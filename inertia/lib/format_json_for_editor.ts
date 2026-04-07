/** Pretty-print JSON for editor display; fall back to minimal object on parse error. */
export function formatJsonForEditor(raw: string): string {
  const s = raw?.trim() ?? ''
  if (!s) {
    return '{\n  \n}'
  }
  try {
    return JSON.stringify(JSON.parse(s), null, 2)
  } catch {
    return '{\n  \n}'
  }
}
