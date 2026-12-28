import type { Requirement } from './types'

export type Span = { start: number; end: number }

const SAME_CHARACTERS: Record<string, string> = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-' }

function simplify(text: string) {
  return text.replace(/[‘’“”–—]/g, (character) => SAME_CHARACTERS[character])
}

// Python counts an emoji as one character and JavaScript often counts two.
// Array.from counts like Python, so positions from the server stay correct.
export function sliceMessage(message: string, start: number, end: number) {
  return Array.from(message).slice(start, end).join('')
}

// The same check as quote_checker.py. Capitals and spacing may differ, words may not.
export function findQuote(message: string, quote: string): Span | null {
  const words = simplify(quote)
    .replace(/^[\s"'.,]+|[\s"'.,]+$/g, '')
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return null

  const pattern = words.map((word) => word.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('\\s+')
  const match = new RegExp(`(?<![\\p{L}\\p{N}_])${pattern}(?![\\p{L}\\p{N}_])`, 'iu').exec(simplify(message))
  if (!match) return null

  const start = Array.from(message.slice(0, match.index)).length
  return { start, end: start + Array.from(match[0]).length }
}

// NO PROOF, NO CONFIRMED LABEL. Every requirement passes through here before it is shown.
export function enforceProof(requirement: Requirement, message: string): Requirement {
  const noSource = { sourceQuote: null, sourceStart: null, sourceEnd: null }
  if (requirement.status === 'missing') return { ...requirement, ...noSource }

  const { sourceQuote, sourceStart, sourceEnd } = requirement
  if (sourceQuote) {
    const positionIsRight =
      sourceStart !== null && sourceEnd !== null && sliceMessage(message, sourceStart, sourceEnd) === sourceQuote
    if (positionIsRight) return requirement

    const span = findQuote(message, sourceQuote)
    if (span) {
      const { start, end } = span
      return { ...requirement, sourceQuote: sliceMessage(message, start, end), sourceStart: start, sourceEnd: end }
    }
  }

  const claimsProof = requirement.status === 'confirmed' && requirement.sourceType === 'ai' && !requirement.confirmedByUser
  if (!claimsProof) return { ...requirement, ...noSource }
  return {
    ...requirement,
    ...noSource,
    status: 'unclear',
    reason: 'We could not find these words in the message, so this needs your review.',
    question: requirement.question ?? askAbout(requirement.title),
  }
}

export function askAbout(title: string) {
  return `Could you tell me more about this: ${title}?`
}