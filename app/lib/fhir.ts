import https from 'node:https'
import crypto from 'node:crypto'
import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'

export type FhirTlsConfig =
  | { mode?: 'default' }
  | {
      mode: 'mtls'
      certPem: string
      keyPem: string
      caPem?: string
      passphrase?: string
      rejectUnauthorized?: boolean
    }

export type FhirAuthConfig =
  | { type?: 'none' }
  | { type: 'basic'; username: string; password: string }
  | { type: 'api_key'; headerName: string; value: string; prefix?: string }
  | {
      type: 'presigned_jwt'
      /**
       * Defaults to `Authorization: Bearer <jwt>`.
       */
      headerName?: string
      headerPrefix?: string
      jwt: string
    }
  | {
      type: 'oauth_client_credentials'
      tokenUrl: string
      clientId: string
      clientSecret: string
      scope?: string
      audience?: string
      extraParams?: Record<string, string>
      /**
       * Defaults to `Authorization: Bearer <token>`.
       * Some vendors use non-standard headers.
       */
      tokenHeaderName?: string
      tokenHeaderPrefix?: string
    }
  | {
      type: 'hmac'
      keyId: string
      secret: string
      /**
       * Defaults to `Authorization`.
       */
      headerName?: string
      /**
       * Defaults to `HMAC-SHA256`.
       */
      scheme?: string
    }
  | {
      type: 'signed_jwt'
      /**
       * Defaults to `Authorization: Bearer <jwt>`.
       */
      headerName?: string
      headerPrefix?: string
      /**
       * Signing algorithm.
       * - HS256 uses `secret`
       * - RS256 uses `privateKeyPem`
       */
      alg: 'HS256' | 'RS256'
      kid?: string
      secret?: string
      privateKeyPem?: string
      issuer?: string
      subject?: string
      audience?: string | string[]
      expiresInSeconds?: number
      claims?: Record<string, unknown>
    }

export type FhirClientConfig = {
  baseUrl: string
  timeoutMs?: number
  tls?: FhirTlsConfig
  auth?: FhirAuthConfig
  defaultHeaders?: Record<string, string>
}

export class FhirHttpError extends Error {
  status: number
  body: unknown
  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'FhirHttpError'
    this.status = status
    this.body = body
  }
}

export type FhirClient = {
  request<T = unknown>(config: Omit<AxiosRequestConfig, 'baseURL'>): Promise<T>
  /**
   * Make an arbitrary request (may be non-FHIR).
   *
   * - Reuses the same Axios instance (so auth interceptors + mTLS agent apply)
   * - You may pass an absolute `url` OR override `baseURL` per request
   */
  requestAny<T = unknown>(config: AxiosRequestConfig): Promise<T>
  requestAnyResponse<T = unknown>(config: AxiosRequestConfig): Promise<import('axios').AxiosResponse<T>>
  read<T = unknown>(resourceType: string, id: string, config?: Omit<AxiosRequestConfig, 'url' | 'method'>): Promise<T>
  search<T = unknown>(query: string, config?: Omit<AxiosRequestConfig, 'url' | 'method'>): Promise<T>
  search<T = unknown>(
    resourceType: string,
    params?: Record<string, string | number | boolean | undefined>,
    config?: Omit<AxiosRequestConfig, 'url' | 'method' | 'params'>
  ): Promise<T>
  create<T = unknown>(resourceType: string, resource: unknown, config?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data'>): Promise<T>
  update<T = unknown>(
    resourceType: string,
    id: string,
    resource: unknown,
    config?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data'>
  ): Promise<T>
  patch<T = unknown>(
    resourceType: string,
    id: string,
    patchOps: unknown,
    config?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data' | 'headers'>
  ): Promise<T>
  delete(resourceType: string, id: string, config?: Omit<AxiosRequestConfig, 'url' | 'method'>): Promise<void>
  transaction<T = unknown>(
    bundle: unknown,
    config?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data' | 'headers'>
  ): Promise<T>
  axios: AxiosInstance
}

type CachedToken = { accessToken: string; expiresAtMs: number }
const tokenCache = new Map<string, CachedToken>()

function nowMs() {
  return Date.now()
}

function base64Url(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input)
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

function jsonBase64Url(obj: unknown) {
  return base64Url(Buffer.from(JSON.stringify(obj)))
}

function signJwtHs256(unsigned: string, secret: string) {
  const sig = crypto.createHmac('sha256', secret).update(unsigned).digest()
  return `${unsigned}.${base64Url(sig)}`
}

function signJwtRs256(unsigned: string, privateKeyPem: string) {
  const sig = crypto.sign('RSA-SHA256', Buffer.from(unsigned), privateKeyPem)
  return `${unsigned}.${base64Url(sig)}`
}

function buildJwt(payload: Record<string, unknown>, opts: { alg: 'HS256' | 'RS256'; kid?: string }) {
  const header: Record<string, unknown> = { alg: opts.alg, typ: 'JWT' }
  if (opts.kid) header.kid = opts.kid
  return `${jsonBase64Url(header)}.${jsonBase64Url(payload)}`
}

function sha256Hex(input: string) {
  return crypto.createHash('sha256').update(input).digest('hex')
}

function canonicalPath(url: URL) {
  // Include pathname + search for signing because some vendors require it.
  return `${url.pathname}${url.search}`
}

function createHttpsAgent(tls?: FhirTlsConfig) {
  if (!tls || tls.mode === undefined || tls.mode === 'default') {
    return undefined
  }
  if (tls.mode !== 'mtls') {
    return undefined
  }
  return new https.Agent({
    cert: tls.certPem,
    key: tls.keyPem,
    ca: tls.caPem,
    passphrase: tls.passphrase,
    rejectUnauthorized: tls.rejectUnauthorized ?? true,
  })
}

async function getClientCredentialsToken(auth: Extract<FhirAuthConfig, { type: 'oauth_client_credentials' }>) {
  const headerName = auth.tokenHeaderName ?? 'Authorization'
  const headerPrefix = auth.tokenHeaderPrefix ?? 'Bearer'

  const cacheKey = [
    'cc',
    auth.tokenUrl,
    auth.clientId,
    auth.scope ?? '',
    auth.audience ?? '',
    headerName,
    headerPrefix,
  ].join('|')

  const cached = tokenCache.get(cacheKey)
  if (cached && cached.expiresAtMs - 15_000 > nowMs()) {
    return cached.accessToken
  }

  const params = new URLSearchParams()
  params.set('grant_type', 'client_credentials')
  if (auth.scope) params.set('scope', auth.scope)
  if (auth.audience) params.set('audience', auth.audience)
  for (const [k, v] of Object.entries(auth.extraParams ?? {})) {
    params.set(k, v)
  }

  const res = await axios.request({
    method: 'POST',
    url: auth.tokenUrl,
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
    },
    auth: { username: auth.clientId, password: auth.clientSecret },
    data: params.toString(),
    timeout: 20_000,
    validateStatus: () => true,
  })

  if (res.status < 200 || res.status >= 300) {
    throw new FhirHttpError('OAuth token request failed', res.status, res.data)
  }

  const body = res.data as { access_token?: string; expires_in?: number }
  if (!body?.access_token) {
    throw new Error('OAuth token response missing access_token')
  }

  const expiresInSeconds = typeof body.expires_in === 'number' ? body.expires_in : 3600
  tokenCache.set(cacheKey, { accessToken: body.access_token, expiresAtMs: nowMs() + expiresInSeconds * 1000 })
  return body.access_token
}

function applyAuthInterceptors(instance: AxiosInstance, config: FhirClientConfig) {
  const auth = config.auth
  if (!auth || !('type' in auth) || auth.type === undefined || auth.type === 'none') {
    return
  }

  if (auth.type === 'basic') {
    instance.interceptors.request.use((req) => {
      req.auth = { username: auth.username, password: auth.password }
      return req
    })
    return
  }

  if (auth.type === 'api_key') {
    instance.interceptors.request.use((req) => {
      req.headers = req.headers ?? {}
      req.headers[auth.headerName] = auth.prefix ? `${auth.prefix} ${auth.value}` : auth.value
      return req
    })
    return
  }

  if (auth.type === 'oauth_client_credentials') {
    instance.interceptors.request.use(async (req) => {
      const token = await getClientCredentialsToken(auth)
      const headerName = auth.tokenHeaderName ?? 'Authorization'
      const headerPrefix = auth.tokenHeaderPrefix ?? 'Bearer'
      req.headers = req.headers ?? {}
      req.headers[headerName] = `${headerPrefix} ${token}`
      return req
    })
    return
  }

  if (auth.type === 'presigned_jwt') {
    instance.interceptors.request.use((req) => {
      const headerName = auth.headerName ?? 'Authorization'
      const headerPrefix = auth.headerPrefix ?? 'Bearer'
      req.headers = req.headers ?? {}
      req.headers[headerName] = `${headerPrefix} ${auth.jwt}`
      return req
    })
    return
  }

  if (auth.type === 'signed_jwt') {
    instance.interceptors.request.use((req) => {
      const headerName = auth.headerName ?? 'Authorization'
      const headerPrefix = auth.headerPrefix ?? 'Bearer'

      const iat = Math.floor(nowMs() / 1000)
      const exp = iat + (auth.expiresInSeconds ?? 300)
      const payload: Record<string, unknown> = {
        iat,
        exp,
        iss: auth.issuer,
        sub: auth.subject,
        aud: auth.audience,
        jti: crypto.randomUUID(),
        ...(auth.claims ?? {}),
      }

      // Remove undefined standard claims so we don't serialize them
      for (const k of ['iss', 'sub', 'aud']) {
        if (payload[k] === undefined) delete payload[k]
      }

      const unsigned = buildJwt(payload, { alg: auth.alg, kid: auth.kid })
      const jwt =
        auth.alg === 'HS256'
          ? signJwtHs256(unsigned, auth.secret ?? '')
          : signJwtRs256(unsigned, auth.privateKeyPem ?? '')

      req.headers = req.headers ?? {}
      req.headers[headerName] = `${headerPrefix} ${jwt}`
      return req
    })
    return
  }

  if (auth.type === 'hmac') {
    instance.interceptors.request.use((req) => {
      const headerName = auth.headerName ?? 'Authorization'
      const scheme = auth.scheme ?? 'HMAC-SHA256'

      const base = String(req.baseURL ?? config.baseUrl).replace(/\/+$/, '')
      const full = new URL(String(req.url ?? ''), `${base}/`)

      const method = String(req.method ?? 'get').toUpperCase()
      const body = req.data === undefined || req.data === null ? '' : typeof req.data === 'string' ? req.data : JSON.stringify(req.data)
      const bodyHash = sha256Hex(body)
      const timestamp = new Date().toISOString()

      const toSign = [method, canonicalPath(full), timestamp, bodyHash].join('\n')
      const signature = crypto.createHmac('sha256', auth.secret).update(toSign).digest('base64')

      req.headers = req.headers ?? {}
      req.headers['x-date'] = timestamp
      req.headers['x-content-sha256'] = bodyHash
      req.headers[headerName] = `${scheme} keyId="${auth.keyId}", signature="${signature}"`

      return req
    })
  }
}

export function createFhirClientFromConfig(config: FhirClientConfig): FhirClient {
  const httpsAgent = createHttpsAgent(config.tls)

  const instance = axios.create({
    baseURL: config.baseUrl,
    timeout: config.timeoutMs ?? 30_000,
    httpsAgent,
    headers: {
      accept: 'application/fhir+json, application/json;q=0.9',
      ...(config.defaultHeaders ?? {}),
    },
    validateStatus: () => true,
  })

  applyAuthInterceptors(instance, config)

  async function requestAnyResponse<T = unknown>(req: AxiosRequestConfig): Promise<import('axios').AxiosResponse<T>> {
    return instance.request(req) as Promise<import('axios').AxiosResponse<T>>
  }

  async function requestAny<T = unknown>(req: AxiosRequestConfig): Promise<T> {
    const res = await requestAnyResponse<T>(req)
    if (res.status < 200 || res.status >= 300) {
      throw new FhirHttpError(`Request failed: ${res.status} ${res.statusText}`, res.status, res.data)
    }
    return res.data
  }

  async function request<T = unknown>(req: Omit<AxiosRequestConfig, 'baseURL'>): Promise<T> {
    const res = await instance.request(req)
    if (res.status < 200 || res.status >= 300) {
      throw new FhirHttpError(`FHIR request failed: ${res.status} ${res.statusText}`, res.status, res.data)
    }
    return res.data as T
  }

  return {
    axios: instance,
    request,
    requestAny,
    requestAnyResponse,
    async read<T = unknown>(resourceType: string, id: string, req?: Omit<AxiosRequestConfig, 'url' | 'method'>) {
      return request<T>({ ...req, method: 'GET', url: `/${resourceType}/${encodeURIComponent(id)}` })
    },
    async search<T = unknown>(
      resourceTypeOrQuery: string,
      paramsOrReq?:
        | Record<string, string | number | boolean | undefined>
        | Omit<AxiosRequestConfig, 'url' | 'method' | 'params'>,
      reqMaybe?: Omit<AxiosRequestConfig, 'url' | 'method' | 'params'>
    ) {
      // search("Task?status=complete") style
      if (resourceTypeOrQuery.includes('?') || resourceTypeOrQuery.startsWith('/')) {
        const url = resourceTypeOrQuery.startsWith('/') ? resourceTypeOrQuery : `/${resourceTypeOrQuery}`
        const req = (paramsOrReq as Omit<AxiosRequestConfig, 'url' | 'method'> | undefined) ?? undefined
        return request<T>({ ...req, method: 'GET', url })
      }

      // search("Task", { status: "complete" }, req) style
      const resourceType = resourceTypeOrQuery
      const params = (paramsOrReq as Record<string, string | number | boolean | undefined> | undefined) ?? undefined
      const req = reqMaybe
      return request<T>({ ...req, method: 'GET', url: `/${resourceType}`, params })
    },
    async create<T = unknown>(
      resourceType: string,
      resource: unknown,
      req?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data'>
    ) {
      return request<T>({
        ...req,
        method: 'POST',
        url: `/${resourceType}`,
        data: resource,
        headers: {
          'content-type': 'application/fhir+json',
          ...(req?.headers ?? {}),
        },
      })
    },
    async update<T = unknown>(
      resourceType: string,
      id: string,
      resource: unknown,
      req?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data'>
    ) {
      return request<T>({
        ...req,
        method: 'PUT',
        url: `/${resourceType}/${encodeURIComponent(id)}`,
        data: resource,
        headers: {
          'content-type': 'application/fhir+json',
          ...(req?.headers ?? {}),
        },
      })
    },
    async patch<T = unknown>(
      resourceType: string,
      id: string,
      patchOps: unknown,
      req?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data' | 'headers'>
    ) {
      return request<T>({
        ...req,
        method: 'PATCH',
        url: `/${resourceType}/${encodeURIComponent(id)}`,
        data: patchOps,
        headers: {
          // FHIR JSON Patch
          'content-type': 'application/json-patch+json',
        },
      })
    },
    async delete(resourceType: string, id: string, req?: Omit<AxiosRequestConfig, 'url' | 'method'>) {
      await requestAny({
        ...req,
        method: 'DELETE',
        url: `/${resourceType}/${encodeURIComponent(id)}`,
      })
    },
    async transaction<T = unknown>(
      bundle: unknown,
      req?: Omit<AxiosRequestConfig, 'url' | 'method' | 'data' | 'headers'>
    ) {
      return request<T>({
        ...req,
        method: 'POST',
        url: `/`,
        data: bundle,
        headers: {
          'content-type': 'application/fhir+json',
        },
      })
    },
  }
}

