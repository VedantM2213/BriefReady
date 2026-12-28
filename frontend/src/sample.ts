import type { ApiBrief, ApiPoint } from './types'

export const SAMPLE_MESSAGE =
  "Hi, I need a modern website for my bakery with online ordering. I'll send the photos on Monday. Need it ASAP."

const EMPTY = { quote: null, start: null, end: null, vague_words: [], reason: null, question: null }

function proven(id: string, category: ApiPoint['category'], priority: number, text: string, quote: string): ApiPoint {
  const start = SAMPLE_MESSAGE.indexOf(quote)
  return { ...EMPTY, id, category, priority, text, quote, start, end: start + quote.length, status: 'confirmed' }
}

function missing(id: string, category: ApiPoint['category'], priority: number, text: string, question: string): ApiPoint {
  return { ...EMPTY, id, category, priority, text, question, status: 'missing' }
}

// A ready-made server reply, so the screens work before the backend does.
export const SAMPLE_REPLY: ApiBrief = {
  points: [
    missing('p1', 'purpose', 1, 'Main purpose of the website', 'What is the main purpose of the website?'),
    proven('p2', 'deliverable', 2, 'Bakery website', 'website for my bakery'),
    {
      ...proven('p3', 'deadline', 3, 'As soon as possible', 'ASAP'),
      status: 'unclear',
      reason: 'Vague wording: “asap”. It does not give a date.',
      question: 'What is your expected launch date?',
    },
    missing('p4', 'budget', 4, 'Budget', 'What budget do you have in mind?'),
    missing('p5', 'pages', 5, 'Number of pages', 'How many pages do you need?'),
    proven('p6', 'feature', 6, 'Online ordering', 'with online ordering'),
    missing('p7', 'other', 6, 'Payment method', 'Which payment methods should online ordering support?'),
    missing('p8', 'written_content', 7, 'Written content', 'Who will write the text for the website?'),
    proven('p9', 'images', 8, 'Client will provide photographs', "I'll send the photos on Monday"),
    missing('p10', 'done', 9, 'Definition of done', 'What must work before you call this finished?'),
    {
      ...proven('p11', 'style', 11, 'Modern', 'modern'),
      status: 'unclear',
      reason: 'Vague wording: “modern”. It means different things to different people.',
      question: 'What design styles or websites do you like?',
    },
  ],
  rejected: [],
}