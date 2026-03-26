import type { ReactNode } from 'react'

/** `**강조**` 구간을 <strong>으로 렌더 */
export function formatInlineBold(text: string): ReactNode {
  const nodes: ReactNode[] = []
  const re = /\*\*(.+?)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(text.slice(last, m.index))
    }
    nodes.push(
      <strong key={`b-${k++}`} className="font-semibold text-slate-900">
        {m[1]}
      </strong>,
    )
    last = re.lastIndex
  }
  if (last < text.length) {
    nodes.push(text.slice(last))
  }
  return nodes.length > 0 ? nodes : text
}
