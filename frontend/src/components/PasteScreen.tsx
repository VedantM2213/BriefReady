import { ArrowRight, LoaderCircle, LockKeyhole } from 'lucide-react'
import { SAMPLE_MESSAGE } from '../sample'
import Logo from './Logo'
import StatusBadge from './StatusBadge'
import ThemeToggle from './ThemeToggle'

const MAX_LENGTH = 4000

const LABELS = [
  { status: 'confirmed', text: 'Your client said it. We show their exact words.' },
  { status: 'unclear', text: 'They mentioned it, but it could mean different things.' },
  { status: 'missing', text: 'They never said it. We never guess it for them.' },
] as const

type Props = {
  message: string
  loading: boolean
  error: string | null
  onChange: (message: string) => void
  onSubmit: () => void
}

export default function PasteScreen({ message, loading, error, onChange, onSubmit }: Props) {
  function submit(event: React.FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-6">
          <Logo />
          <p className="order-last basis-full text-xs font-semibold text-soft sm:order-none sm:ml-auto sm:basis-auto">
            CLEARER PROJECTS START HERE
          </p>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12">
        <h1 className="text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
          Every project starts with a conversation.
        </h1>
        <p className="mt-3 max-w-2xl text-soft sm:text-lg">
          Paste your client's message. We'll identify what's clear, what's vague, and what's still missing.
        </p>

        <form onSubmit={submit} className="mt-7">
          <div className="panel overflow-hidden focus-within:border-ink">
            <label htmlFor="message" className="block border-b border-line bg-page px-4 py-3 text-xs font-bold sm:px-5">
              SOURCE MESSAGE
            </label>
            <textarea
              id="message"
              className="block min-h-56 w-full resize-y bg-surface p-4 font-source text-base leading-8 outline-none placeholder:text-soft sm:p-5 sm:text-lg sm:leading-9"
              maxLength={MAX_LENGTH}
              value={message}
              onChange={(event) => onChange(event.target.value)}
              readOnly={loading}
              placeholder="Paste your client's WhatsApp message or email here..."
              aria-describedby="privacy"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 sm:px-5">
              <button type="button" className="button" onClick={() => onChange(SAMPLE_MESSAGE)} disabled={loading}>
                Use an example
              </button>
              <p className="text-xs text-soft">{message.length} / {MAX_LENGTH} characters</p>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-md border border-missing/40 bg-missing-bg px-4 py-3 text-sm font-medium text-missing">
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p id="privacy" className="flex max-w-lg gap-2 text-sm text-soft">
              <LockKeyhole size={16} className="mt-0.5 shrink-0" aria-hidden />
              Your message will be sent to an AI service (Groq) for analysis. Avoid sharing sensitive personal or payment information.
            </p>
            <button type="submit" className="button-dark min-h-12 shrink-0 text-base sm:px-7" disabled={loading || !message.trim()}>
              {loading ? 'Checking the evidence' : 'Analyse message'}
              {loading ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
            </button>
          </div>
        </form>

        <dl className="mt-10 grid gap-5 border-t border-line pt-6 sm:grid-cols-3">
          {LABELS.map(({ status, text }) => (
            <div key={status}>
              <dt><StatusBadge status={status} /></dt>
              <dd className="mt-2 text-sm text-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </main>
    </>
  )
}