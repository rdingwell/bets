import { useEffect, useState, type FC } from 'react'
import type { Extension } from '@codemirror/state'

type Props = {
  value: string
  onChange: (value: string) => void
  invalid?: boolean
}

const JsonConfigurationEditor: FC<Props> = ({ value, onChange, invalid }) => {
  const [loaded, setLoaded] = useState(false)
  const [Cm, setCm] = useState<(typeof import('@uiw/react-codemirror'))['default'] | null>(null)
  const [extensions, setExtensions] = useState<Extension[]>([])

  useEffect(() => {
    let cancelled = false
    void Promise.all([
      import('@uiw/react-codemirror'),
      import('@codemirror/lang-json'),
      import('@codemirror/view'),
    ]).then(([cm, js, vw]) => {
      if (cancelled) return
      setCm(() => cm.default)
      setExtensions([js.json(), vw.EditorView.lineWrapping])
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!loaded || !Cm) {
    return (
      <div
        className="min-h-[240px] rounded border border-[var(--gray-4)] bg-[var(--gray-1)] p-4 font-mono text-sm text-[var(--gray-6)]"
        aria-busy="true"
      >
        Loading JSON editor…
      </div>
    )
  }

  return (
    <div
      className={`json-config-editor rounded border border-[var(--gray-4)] overflow-hidden ${invalid ? 'ring-2 ring-[#fb2c36] ring-offset-0' : ''}`}
      data-invalid={invalid ? 'true' : undefined}
    >
      <Cm
        value={value}
        height="240px"
        theme="light"
        extensions={extensions}
        onChange={onChange}
        basicSetup={{ lineNumbers: true, foldGutter: true }}
        placeholder='{\n  "example": true\n}'
      />
    </div>
  )
}

export default JsonConfigurationEditor
