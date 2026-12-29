import { askAbout } from './evidence'
import type { Brief, Category, Requirement, Status } from './types'

export const STATUSES: Record<Status, { name: string; symbol: string }> = {
  confirmed: { name: 'Confirmed', symbol: '✓' },
  unclear: { name: 'Unclear', symbol: '~' },
  missing: { name: 'Missing', symbol: '?' },
}

export const CATEGORY_TITLES: Record<Category, string> = {
  purpose: 'Main purpose',
  deliverable: 'Project type',
  pages: 'Pages',
  feature: 'Functionality',
  deadline: 'Timeline',
  budget: 'Budget',
  written_content: 'Written content',
  images: 'Photos and images',
  done: 'Definition of done',
  style: 'Design preference',
  constraint: 'Limit',
  other: 'Other detail',
}

export const MAX_QUESTIONS = 5

// Facts, limits and content the client supplies are not things the freelancer delivers.
const NOT_DELIVERABLES: Category[] = [
  'purpose', 'deadline', 'budget', 'style', 'constraint', 'written_content', 'images',
]

export function getDeliverables(requirements: Requirement[]) {
  return requirements.filter((r) => r.status === 'confirmed' && !NOT_DELIVERABLES.includes(r.category))
}

export function describe(requirement: Requirement) {
  return requirement.description || requirement.title
}

export function getQuestions(requirements: Requirement[]) {
  const seen = new Set<string>()
  const open = requirements
    .filter((r) => r.status !== 'confirmed' && r.question)
    .sort((a, b) => a.priority - b.priority)
    .filter((r) => !seen.has(r.question!) && seen.add(r.question!))
  return { now: open.slice(0, MAX_QUESTIONS), later: open.slice(MAX_QUESTIONS) }
}

// Says when a person, not the AI and its quote check, stands behind a point.
export function getOrigin(requirement: Requirement): string | null {
  if (requirement.sourceType === 'user') return 'Added by you'
  if (requirement.status === 'confirmed' && !requirement.sourceQuote) return 'Confirmed by you, no client quote'
  if (requirement.status === 'confirmed' && requirement.confirmedByUser) return 'Confirmed by you'
  if (requirement.editedByUser) return 'Edited by you'
  return null
}

export function relabel(requirement: Requirement, status: Status): Requirement {
  return {
    ...requirement,
    // A missing point keeps only its name, because its answer is not known.
    ...(status === 'missing' && { title: describe(requirement), description: '' }),
    status,
    confirmedByUser: status === 'confirmed',
    reason: status === 'unclear' ? 'You marked this as unclear.' : null,
    question: status === 'confirmed' ? requirement.question : (requirement.question ?? askAbout(describe(requirement))),
  }
}

export function questionsAsText(requirements: Requirement[]) {
  const questions = getQuestions(requirements).now.map((r, i) => `${i + 1}. ${r.question}`)
  return ['Hi! Before I start, could you help me with these questions?', '', ...questions].join('\n')
}

export function briefAsText(brief: Brief) {
  const lines = [brief.title || 'Project brief', 'DRAFT: please check every point before work starts.']

  for (const status of ['confirmed', 'unclear', 'missing'] as const) {
    const group = brief.requirements.filter((r) => r.status === status)
    if (group.length === 0) continue
    lines.push('', STATUSES[status].name.toUpperCase())
    for (const item of group) {
      const detail = item.description || (status === 'missing' ? 'To be confirmed' : '')
      const origin = getOrigin(item)?.replace('by you', 'by the freelancer')
      lines.push(`- ${item.title}${detail ? `: ${detail}` : ''}${origin ? ` (${origin})` : ''}`)
      if (item.sourceQuote) lines.push(`  Client's words: "${item.sourceQuote}"`)
    }
  }

  const deliverables = getDeliverables(brief.requirements)
  if (deliverables.length > 0) {
    lines.push('', 'PROJECT DELIVERABLES (confirmed only)')
    deliverables.forEach((r) => lines.push(`[${r.delivered ? 'x' : ' '}] ${describe(r)}`))
  }

  const { now, later } = getQuestions(brief.requirements)
  if (now.length > 0) {
    lines.push('', 'QUESTIONS TO CLARIFY')
    ;[...now, ...later].forEach((r, i) => lines.push(`${i + 1}. ${r.question}`))
  }

  lines.push('', 'ORIGINAL MESSAGE', brief.message)
  return lines.join('\n')
}