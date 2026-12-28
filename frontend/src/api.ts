import { CATEGORY_TITLES } from './briefTools'
import { enforceProof } from './evidence'
import { SAMPLE_MESSAGE, SAMPLE_REPLY } from './sample'
import type { ApiBrief, ApiPoint, Brief, Requirement } from './types'

// "npx vite --mode sample" runs the site with sample data and no server.
const USE_SAMPLE = import.meta.env.MODE === 'sample'

export async function analyseMessage(message: string): Promise<Brief> {
  const reply = USE_SAMPLE ? await askSample(message) : await askServer(message)
  const requirements = reply.points.map((point) => enforceProof(toRequirement(point), message))
  const project = requirements.find((r) => r.category === 'deliverable' && r.status === 'confirmed')
  return { message, title: project?.description ?? '', requirements, rejected: reply.rejected }
}

function toRequirement(point: ApiPoint): Requirement {
  const isMissing = point.status === 'missing'
  return {
    id: point.id,
    category: point.category,
    title: isMissing ? point.text : CATEGORY_TITLES[point.category],
    description: isMissing ? '' : point.text,
    status: point.status,
    sourceQuote: point.quote,
    sourceStart: point.start,
    sourceEnd: point.end,
    sourceType: 'ai',
    reason: point.reason,
    question: point.question,
    priority: point.priority,
    confirmedByUser: false,
    editedByUser: false,
    delivered: false,
  }
}

async function askServer(message: string): Promise<ApiBrief> {
  let response: Response
  try {
    response = await fetch('/api/brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    })
  } catch {
    throw new Error('Could not reach the server. Check your internet connection and try again.')
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    const detail = problem?.detail
    throw new Error(typeof detail === 'string' ? detail : 'Something went wrong. Please try again.')
  }
  return response.json()
}

async function askSample(message: string): Promise<ApiBrief> {
  await new Promise((done) => setTimeout(done, 900))
  if (message.trim() !== SAMPLE_MESSAGE) {
    throw new Error('Sample mode has no AI, so it only reads the example. Press “Use an example”.')
  }
  return SAMPLE_REPLY
}