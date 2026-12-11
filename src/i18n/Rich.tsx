import { Fragment, type ReactNode } from 'react'
import { A } from '@/components/doc'

const TOKEN = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g

/**
 * Renders a dictionary string with inline formatting:
 * **bold**, `code`, [label](/route/) or [label](https://…). Links go through <A>,
 * so internal routes use the router and external ones open in a new tab.
 */
export function Rich({ text }: { text: string }): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0
    if (i > last) out.push(text.slice(last, i))
    const key = out.length
    if (m[1] !== undefined) out.push(<strong key={key}>{Rich({ text: m[1] })}</strong>)
    else if (m[2] !== undefined) out.push(<code key={key}>{m[2]}</code>)
    else
      out.push(
        <A key={key} href={m[4]}>
          {Rich({ text: m[3] })}
        </A>,
      )
    last = i + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return <Fragment>{out}</Fragment>
}
