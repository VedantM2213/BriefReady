export type Status = 'confirmed' | 'unclear' | 'missing'

export type Category =
  | 'purpose'
  | 'deliverable'
  | 'pages'
  | 'feature'
  | 'deadline'
  | 'budget'
  | 'written_content'
  | 'images'
  | 'done'
  | 'style'
  | 'constraint'
  | 'other'

// ---------- What the server sends. These match schemas.py in the backend. ----------

export type ApiPoint = {
  id: string
  category: Category
  status: Status
  text: string
  quote: string | null
  start: number | null
  end: number | null
  vague_words: string[]
  reason: string | null
  question: string | null
  priority: number
}

export type RejectedPoint = { text: string; quote: string }

export type ApiBrief = { points: ApiPoint[]; rejected: RejectedPoint[] }

// ---------- What the screens use ----------

export type Requirement = {
  id: string
  category: Category
  title: string
  description: string
  status: Status
  sourceQuote: string | null
  sourceStart: number | null
  sourceEnd: number | null
  sourceType: 'ai' | 'user'
  reason: string | null
  question: string | null
  priority: number
  confirmedByUser: boolean
  editedByUser: boolean
  delivered: boolean
}

export type Brief = {
  message: string
  title: string
  requirements: Requirement[]
  rejected: RejectedPoint[]
}