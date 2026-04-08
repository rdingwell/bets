import { Job } from 'adonisjs-jobs'
import { DelayedError } from 'bullmq'
import PatientDataRequest from '#models/patient_data_request'
import { renderLiquidTemplate } from '#lib/liquid'
import { createFhirClientFromConfig } from '#lib/fhir'
import app from '@adonisjs/core/services/app'
import type { FhirClientConfig } from '#lib/fhir'
import type { PollingConfig } from '#config/fhir'
import { processCompletedTaskOutputs } from '#lib/task_output_processor'
import { DateTime } from 'luxon'

export type SubmitAndPollFhirTaskPayload = {
  patientDataRequestId: number
  pollAttempt?: number
}

function computeBackoffMs(attempt: number, opts: { initialDelayMs: number; maxDelayMs: number }): number {
  const initial = opts.initialDelayMs
  const max = opts.maxDelayMs
  const base = Math.min(max, initial * Math.pow(2, Math.max(0, attempt - 1)))
  const jitter = Math.floor(base * (Math.random() * 0.2 - 0.1)) // +/-10%
  return Math.max(0, base + jitter)
}

export default class SubmitAndPollFhirTask extends Job {
  async handle(payload: SubmitAndPollFhirTaskPayload) {
    const req = await PatientDataRequest.query()
      .where('id', payload.patientDataRequestId)
      .preload('healthSite', (q) => q.preload('template'))
      .first()

    if (!req) {
      this.logger.warn({ id: payload.patientDataRequestId }, 'PatientDataRequest not found')
      return
    }

    // Keep bullmq job id stable/visible for debugging
    if (!req.bullmqJobId && this.job?.id) {
      req.bullmqJobId = String(this.job.id)
      await req.save()
    }

    const site = req.healthSite
    const template = site?.template
    if (!site || !template) {
      req.status = 'failed'
      req.errorMessage = 'Health site or template not found'
      await req.save()
      return
    }

    const fhirConfig = app.config.get('fhir.servers.ehx') as FhirClientConfig
    const localFhirConfig = app.config.get('fhir.servers.local') as FhirClientConfig
    const polling = app.config.get('fhir.taskPolling') as PollingConfig

    if (!fhirConfig || typeof fhirConfig.baseUrl !== 'string' || fhirConfig.baseUrl.length === 0) {
      req.status = 'failed'
      req.errorMessage = 'Invalid FHIR configuration (missing baseUrl)'
      await req.save()
      return
    }

    const fhir = createFhirClientFromConfig(fhirConfig)
    const localFhir = createFhirClientFromConfig(localFhirConfig)

    // Phase A: render + submit Task
    if (!req.remoteTaskId) {
      req.status = 'running'
      req.errorMessage = null
      await req.save()

      const liquidContext = {
        request: {
          id: req.id,
          patientIdAtSite: req.patientIdAtSite,
          periodStart: req.periodStart.toISODate(),
          periodEnd: req.periodEnd.toISODate(),
          userId: req.userId,
          healthSiteId: req.healthSiteId,
          batchId: req.batchId,
        },
        site: {
          id: site.id,
          name: site.name,
          slug: site.slug,
          configuration: (() => {
            try {
              return JSON.parse(site.configuration)
            } catch {
              return null
            }
          })(),
        },
      }

      let rendered: string
      try {
        rendered = await renderLiquidTemplate(template.liquid, liquidContext)
      } catch (e) {
        req.status = 'failed'
        req.errorMessage = e instanceof Error ? e.message : 'Template render failed'
        await req.save()
        return
      }

      let taskResource: any
      try {
        taskResource = JSON.parse(rendered)
      } catch {
        req.status = 'failed'
        req.errorMessage = 'Template output is not valid JSON'
        await req.save()
        return
      }

      if (!taskResource || taskResource.resourceType !== 'Task') {
        req.status = 'failed'
        req.errorMessage = 'Template output must be a FHIR Task resource'
        await req.save()
        return
      }

      const created = await fhir.create<any>('Task', taskResource)
      const remoteId = created?.id
      if (!remoteId || typeof remoteId !== 'string') {
        req.status = 'failed'
        req.errorMessage = 'FHIR server did not return Task.id'
        await req.save()
        return
      }

      req.remoteTaskId = remoteId
      await req.save()
    }

    // Phase B: poll status
    const task = await fhir.read<any>('Task', req.remoteTaskId)
    const status = task?.status

    if (status === 'completed') {
      try {
        const { downloadedUrls, totalCount, countsByResourceType } = await processCompletedTaskOutputs({
          task,
          siteConfigurationJson: site.configuration,
          fhir,
          localFhir,
        })

        req.status = 'completed'
        req.errorMessage = null
        req.resultJson = {
          taskId: req.remoteTaskId,
          downloadedUrls,
          totalCount,
          countsByResourceType,
        }
        await req.save()
        return
      } catch (e) {
        req.status = 'failed'
        req.errorMessage = e instanceof Error ? e.message : 'Failed processing completed Task outputs'
        req.resultJson = {
          error: {
            code: 'PROCESSING_ERROR',
            message: req.errorMessage,
            timestamp: DateTime.utc().toISO(),
            stack: e instanceof Error ? e.stack : undefined,
          },
        }
        await req.save()
        throw e
      }
    }

    if (status === 'failed') {
      req.status = 'failed'
      req.errorMessage = task?.statusReason?.text ?? 'Task failed'
      req.resultJson = {
        error: {
          code: 'TASK_FAILED',
          message: req.errorMessage,
          timestamp: DateTime.utc().toISO(),
        },
      }
      await req.save()
      return
    }

    // Not terminal: reschedule same job id via BullMQ moveToDelayed
    const attempt = (payload.pollAttempt ?? 0) + 1
    if (attempt > polling.maxAttempts) {
      req.status = 'failed'
      req.errorMessage = 'Timed out waiting for Task completion'
      req.resultJson = {
        error: {
          code: 'TIMEOUT',
          message: req.errorMessage,
          timestamp: DateTime.utc().toISO(),
        },
      }
      await req.save()
      return
    }

    const delayMs = computeBackoffMs(attempt, polling)

    // Persist next attempt in the job payload itself
    await this.job.updateData({
      patientDataRequestId: payload.patientDataRequestId,
      pollAttempt: attempt,
    })

    await this.job.moveToDelayed(Date.now() + delayMs, this.job.token)
    throw new DelayedError()
  }
}

