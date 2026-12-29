import { ClipboardList, MessageCircleQuestionMark, RotateCcw } from 'lucide-react'
import { useCallback, useState } from 'react'
import { briefAsText, getQuestions, questionsAsText } from '../briefTools'
import { enforceProof } from '../evidence'
import type { Brief, Requirement } from '../types'
import Deliverables from './Deliverables'
import FindingsPanel from './FindingsPanel'
import Logo from './Logo'
import Questions from './Questions'
import SourcePanel, { type Selection } from './SourcePanel'
import ThemeToggle from './ThemeToggle'
import Toast, { type ToastMessage } from './Toast'
type Props = { brief: Brief; onChange: (brief: Brief) => void; onStartOver: () => void }
export default function Workspace({ brief, onChange, onStartOver }: Props) {
  
const [selection, setSelection] = useState<Selection | null>(null)
  
const [toast, setToast] = useState<ToastMessage | null>(null)
  
const [confirmingStart, setConfirmingStart] = useState(false)
  
const { message, title, requirements } = brief
  
const closeToast = useCallback(() => setToast(null), [])
  
// Any other change closes the Undo message, so Undo can never erase newer work.
  
function update(changed: Brief) {
    
closeToast()
    
onChange(changed)
  
}
  
function setRequirements(list: Requirement[]) {
    
update({ ...brief, requirements: list.map((r) => enforceProof(r, message)) })
  
}
  
function changeRequirement(changed: Requirement) {
    
setRequirements(requirements.map((r) => (r.id === changed.id ? changed : r)))
  
}
  
function deleteRequirement(deleted: Requirement) {
    
setRequirements(requirements.filter((r) => r.id !== deleted.id))
    
setToast({ id: Date.now(), text: 'Requirement deleted', undo: () => onChange(brief) })
  
}
  
function changeQuestion(oldQuestion: string, newQuestion: string) {
    
setRequirements(requirements.map((r) => (r.question === oldQuestion ? { ...r, question: newQuestion } : r)))
  
}
  
function showEvidence(id: string) {
    
setSelection({ id, click: Date.now() })
  
}
  
function showRequirement(id: string) {
    
showEvidence(id)
    
document.getElementById(`requirement-${id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  
}
  
async function copy(text: string, success: string) {
    
try {
      
await navigator.clipboard.writeText(text)
      
setToast({ id: Date.now(), text: success })
    
} catch {
      
setToast({ id: Date.now(), text: 'Your browser blocked copying. Please try again.', failed: true })
    
}
  
}
  
const copyBrief = () => copy(briefAsText(brief), 'Brief copied')
  
const copyQuestions = () => copy(questionsAsText(requirements), 'Questions copied')
  
const nothingFound = !requirements.some((r) => r.sourceQuote || r.sourceType === 'user')
  
const noQuestions = getQuestions(requirements).now.length === 0
  
return (
    
<>
      
<header className="border-b border-line bg-surface">
        
<div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          
<Logo />
          
<div className="order-last min-w-0 flex-1 basis-full sm:order-none sm:basis-60 sm:border-l sm:border-line sm:pl-6">
            
<p className="text-xs text-soft">Projects / New brief</p>
            
<input
              
aria-label="Project title"
              
className="w-full rounded font-heading text-lg font-bold placeholder:text-soft hover:bg-page"
              
value={title}
              
placeholder="Name this project"
              
onChange={(event) => update({ ...brief, title: event.target.value })}
            
/>
          
</div>
          
<div className="ml-auto flex items-center gap-2">
            
{confirmingStart ? (
              
<>
                
<span className="text-sm">Delete this brief?</span>
                
<button type="button" className="button text-missing" onClick={onStartOver}>Delete</button>
                
<button type="button" className="button" onClick={() => setConfirmingStart(false)} autoFocus>Cancel</button>
              
</>
            
) : (
              
<>
                
<span className="hidden rounded border border-line px-2 py-0.5 text-xs font-semibold text-soft sm:inline">Draft</span>
                
<button type="button" className="button-small" onClick={() => setConfirmingStart(true)}>
                  
<RotateCcw size={14} aria-hidden />Start over
                
</button>
              
</>
            
)}
            
<ThemeToggle />
          
</div>
        
</div>
      
</header>
      
<main className="mx-auto max-w-[1360px] px-4 pt-4 pb-6 sm:px-6 sm:pt-6">
        
<h1 className="sr-only">Project brief</h1>
        
{nothingFound && (
          
<p role="status" className="mb-4 rounded-md border border-unclear/40 bg-unclear-bg px-4 py-3 text-sm">
            
We could not find any project details in this message. Try pasting the client's full request.
          
</p>
        
)}
        
<div className="panel lg:grid lg:grid-cols-[2fr_3fr]">
          
<SourcePanel
            
message={message}
            
requirements={requirements}
            
selection={selection}
            
onSelect={showRequirement}
            
onBack={() => document.getElementById(`requirement-${selection?.id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })}
          
/>
          
<FindingsPanel
            
message={message}
            
requirements={requirements}
            
rejected={brief.rejected}
            
selectedId={selection?.id ?? null}
            
onSelect={showEvidence}
            
onAdd={(added) => setRequirements([...requirements, added])}
            
onChange={changeRequirement}
            
onDelete={deleteRequirement}
          
/>
        
</div>
        
<div className="mt-4 grid items-start gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[2fr_3fr]">
          
<Deliverables requirements={requirements} onChange={changeRequirement} />
          
<Questions requirements={requirements} onChange={changeQuestion} onCopy={copyQuestions} />
        
</div>
      
</main>
      
<footer className="border-t border-line bg-surface sm:sticky sm:bottom-0">
        
<div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
          
<button type="button" className="button" onClick={copyQuestions} disabled={noQuestions}>
            
<MessageCircleQuestionMark size={16} aria-hidden />Copy client questions
          
</button>
          
<button type="button" className="button-dark" onClick={copyBrief}>
            
<ClipboardList size={16} aria-hidden />Copy complete brief
          
</button>
        
</div>
      
</footer>
      
<Toast toast={toast} onClose={closeToast} />
    
</>
  
)
}
