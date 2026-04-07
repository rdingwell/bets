import { useEffect, useState, type FC } from 'react'
import type { Extension } from '@codemirror/state'

type Props = {
  value: string
  onChange: (value: string) => void
  invalid?: boolean
}

/**
 * CodeMirror + Liquid loads only in the browser so SSR never touches `window`.
 */
const LiquidTemplateEditor: FC<Props> = ({ value, onChange, invalid }) => {
  const [loaded, setLoaded] = useState(false)
  const [Cm, setCm] = useState<
    (typeof import('@uiw/react-codemirror'))['default'] | null
  >(null)
  const [extensions, setExtensions] = useState<Extension[]>([])

  useEffect(() => {
    let cancelled = false
    void Promise.all([
      import('@uiw/react-codemirror'),
      import('@codemirror/lang-liquid'),
      import('@codemirror/view'),
    ]).then(([cm, lq, vw]) => {
      if (cancelled) return
      setCm(() => cm.default)
      setExtensions([lq.liquid(), lq.closePercentBrace, vw.EditorView.lineWrapping])
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!loaded || !Cm) {
    return (
      <div
        className="min-h-[280px] rounded border border-[var(--gray-4)] bg-[var(--gray-1)] p-4 font-mono text-sm text-[var(--gray-6)]"
        aria-busy="true"
      >
        Loading editor…
      </div>
    )
  }

  return (
    <div
      className={`liquid-template-editor rounded border border-[var(--gray-4)] overflow-hidden ${invalid ? 'ring-2 ring-[#fb2c36] ring-offset-0' : ''}`}
      data-invalid={invalid ? 'true' : undefined}
    >
      <Cm
        value={value}
        height="280px"
        theme="light"
        extensions={extensions}
        onChange={onChange}
        basicSetup={{ lineNumbers: true, foldGutter: true }}
        placeholder="{% comment %} Liquid template {% endcomment %}"
      />
    </div>
  )
}

export default LiquidTemplateEditor
