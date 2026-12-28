import { enforceProof } from './evidence'
import type { Brief } from './types'

const KEY = 'briefready.brief'

export function loadBrief(): Brief | null {
  try {
    const saved = localStorage.getItem(KEY)
    if (!saved) return null
    const brief: Brief = JSON.parse(saved)
    return { ...brief, requirements: brief.requirements.map((r) => enforceProof(r, brief.message)) }
  } catch {
    return null
  }
}

export function saveBrief(brief: Brief) {
  try {
    localStorage.setItem(KEY, JSON.stringify(brief))
  } catch {
    // Storage can be full or blocked. The brief still works, it is just not saved.
  }
}

export function deleteBrief() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was saved, so there is nothing to delete.
  }
}