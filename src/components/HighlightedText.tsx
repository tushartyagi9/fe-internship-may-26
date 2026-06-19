import type { ReactNode } from 'react'

interface HighlightedTextProps {
  text: string
  query: string
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function HighlightedText({ text, query }: HighlightedTextProps) {
  const term = query.trim()

  if (!term) return <>{text}</>

  const pattern = new RegExp(`(${escapeRegExp(term)})`, 'ig')
  const parts = text.split(pattern)

  return (
    <>
      {parts.map((part, index): ReactNode => {
        if (!part) return null

        return part.toLowerCase() === term.toLowerCase() ? (
          <mark key={`${part}-${index}`} className="rounded bg-yellow-400/20 px-0.5 text-yellow-200">
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      })}
    </>
  )
}
