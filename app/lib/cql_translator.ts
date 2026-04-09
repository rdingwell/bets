import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
if (!('require' in globalThis)) {
  ;(globalThis as any).require = require
}

const modelsDir = join(process.cwd(), 'app', 'lib', 'cql', 'models')
const librariesDir = join(process.cwd(), 'app', 'lib', 'cql', 'libraries')

let _loaded = false
let _ModelManager: any
let _LibraryManager: any
let _CqlTranslator: any
let _DefaultModelInfoProvider: any
let _DefaultLibrarySourceProvider: any
let _stringAsPath: any
let _stringAsSource: any

async function ensureLoaded() {
  if (_loaded) return

  const mod = await import('@cqframework/cql/cql-to-elm')
  _ModelManager = mod.ModelManager
  _LibraryManager = mod.LibraryManager
  _CqlTranslator = mod.CqlTranslator
  _DefaultModelInfoProvider = mod.DefaultModelInfoProvider
  _DefaultLibrarySourceProvider = mod.DefaultLibrarySourceProvider
  _stringAsPath = mod.stringAsPath
  _stringAsSource = mod.stringAsSource

  _loaded = true
}

function makeLibrarySourceProvider(): any {
  const provider = new _DefaultLibrarySourceProvider(_stringAsPath(librariesDir))

  const resolve = (libraryId: any): any => {
    const name: string = libraryId.c8i_1
    const version: string | null = libraryId.e8i_1 ?? null

    const candidates: string[] = []
    if (version) candidates.push(join(librariesDir, `${name}-${version}.cql`))
    candidates.push(join(librariesDir, `${name}.cql`))

    for (const path of candidates) {
      if (existsSync(path)) {
        return _stringAsSource(readFileSync(path, 'utf8'))
      }
    }
    return null
  }

  provider.getLibrarySource = resolve
  provider.getLibraryContent = (libraryId: any, _type?: any) => resolve(libraryId)
  return provider
}

export async function translateCqlToElm(cql: string): Promise<{ elm: any; errors: string[] }> {
  await ensureLoaded()

  const modelManager = new _ModelManager()
  modelManager.modelInfoLoader.registerModelInfoProvider(
    new _DefaultModelInfoProvider(_stringAsPath(modelsDir))
  )

  const libraryManager = new _LibraryManager(modelManager)
  libraryManager.librarySourceLoader.registerProvider(makeLibrarySourceProvider())

  const translator = _CqlTranslator.fromText(cql, libraryManager)

  const errors: string[] = []
  const exceptions = translator.errors
  if (exceptions) {
    const list = exceptions.asJsReadonlyArrayView?.() ?? []
    for (const ex of list) {
      if (ex) {
        const msg = typeof ex.getMessage === 'function' ? ex.getMessage() : String(ex)
        errors.push(msg)
      }
    }
  }

  const elmJson = translator.toJson()
  const elm = JSON.parse(elmJson)

  return { elm, errors }
}
