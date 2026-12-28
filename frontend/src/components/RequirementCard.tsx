import { BadgeCheck, Pencil, Quote, Tag, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { getOrigin, relabel, STATUSES } from '../briefTools'
import type { Requirement, Status } from '../types'
import RequirementForm, { type FormValues } from './RequirementForm'
const EVIDENCE = {
  
confirmed: 'border-confirmed/30 bg-confirmed-bg hover:border-confirmed',
  
unclear: 'border-unclear/40 bg-unclear-bg hover:border-unclear',
  
missing: '',
}
type Props = {
  
requirement: Requirement
  
message: string
  
selected: boolean
  
onSelect: () => void
  
onChange: (requirement: Requirement) => void
  
onDelete: () => void
}
export default function RequirementCard({ requirement, message, selected, onSelect, onChange, onDelete }: Props) {
  
const [mode, setMode] = useState<'view' | 'edit' | 'relabel'>('view')
  
const [newStatus, setNewStatus] = useState(requirement.status)
  
const { title, description, status, sourceQuote, reason } = requirement
  
const origin = getOrigin(requirement)
  
const name = description || title
  
function saveEdit(values: FormValues) {
    
const quote = values.quote || null
    
const labelled = newStatus === status ? requirement : relabel(requirement, newStatus)
    
onChange({
      
...labelled,
      
title: values.title,
      
description: values.description,
      
sourceQuote: quote,
      
// Forget the old position if the quote changed. It is found again on save.
      
sourceStart: quote === sourceQuote ? requirement.sourceStart : null,
      
sourceEnd: quote === sourceQuote ? requirement.sourceEnd : null,
      
// Without a quote, only the user stands behind a confirmed point.
      
confirmedByUser: labelled.confirmedByUser || (status === 'confirmed' && quote !== sourceQuote),
      
editedByUser: true,
    
})
    
setMode('view')
  
}
  
function startEditing(withStatus: Status) {
    
setNewStatus(withStatus)
    
setMode('edit')
  
}
  
function chooseLabel(chosen: Status) {
    
// A missing point has no answer yet, so ask for it before changing the label.
    
if (status === 'missing' && chosen !== 'missing') return startEditing(chosen)
    
if (chosen !== status) onChange(relabel(requirement, chosen))
    
setMode('view')
  
}
  
return (
    
<li id={`requirement-${requirement.id}`} className={`scroll-mt-4 px-4 py-3 sm:px-6 ${selected ? 'bg-page' : ''}`}>
      
{mode === 'edit' ? (
        
<RequirementForm
          
message={message}
          
values={{ title, description, quote: sourceQuote ?? '', status: newStatus }}
          
needsDetail={newStatus !== status}
          
saveLabel={newStatus === status ? 'Save' : `Save as ${STATUSES[newStatus].name}`}
          
onSave={saveEdit}
          
onCancel={() => setMode('view')}
        
/>
      
) : (
        
<>
          
<div className="flex flex-wrap items-start justify-between gap-x-4">
            
<div className="min-w-0 flex-1 basis-56">
              
<h4 className="text-[15px] leading-6 break-words">
                
{status === 'missing' ? (
                  
<strong className="font-semibold">{title}</strong>
                
) : (
                  
<>
                    
<span className="text-soft">{title}{description && ': '}</span>
                    
<strong className="font-semibold">{description}</strong>
                  
</>
                
)}
              
</h4>
              
{status === 'missing' && <p className="text-sm text-soft">{description || 'To be confirmed'}</p>}
            
</div>
            
<div className="-mr-2.5 flex max-sm:order-last max-sm:-ml-2.5 max-sm:w-full">
              
<button type="button" className="button-small" onClick={() => startEditing(status)} aria-label={`Edit ${name}`}>
                
<Pencil size={14} aria-hidden />Edit
              
</button>
              
<button
                
type="button"
                
className="button-small"
                
onClick={() => setMode(mode === 'relabel' ? 'view' : 'relabel')}
                
aria-expanded={mode === 'relabel'}
                
aria-label={`Relabel ${name}`}
              
>
                
<Tag size={14} aria-hidden />Relabel
              
</button>
              
<button type="button" className="button-small hover:text-missing" onClick={onDelete} aria-label={`Delete ${name}`}>
                
<Trash2 size={14} aria-hidden />Delete
              
</button>
            
</div>
          
</div>
          
{mode === 'relabel' && (
            
<div role="group" aria-label={`New label for ${name}`} className="my-2 flex flex-wrap gap-2">
              
{(Object.keys(STATUSES) as Status[]).map((option) => (
                
<button key={option} type="button" aria-pressed={option === status} className={`button ${option === status ? 'border-ink' : ''}`} onClick={() => chooseLabel(option)}>
                  
<span aria-hidden>{STATUSES[option].symbol}</span>{STATUSES[option].name}
                
</button>
              
))}
            
</div>
          
)}
          
{sourceQuote && (
            
<button
              
type="button"
              
onClick={onSelect}
              
aria-pressed={selected}
              
aria-label={`Show “${sourceQuote}” in the source message`}
              
className={`mt-1.5 flex min-h-11 max-w-full items-start gap-2 rounded-md border px-3 py-2.5 text-left font-source text-sm leading-6 sm:min-h-0 sm:py-1.5 ${EVIDENCE[status]} ${selected ? 'outline-2 outline-ink' : ''}`}
            
>
              
<Quote size={14} className="mt-1.5 shrink-0" aria-hidden />
              
<span className="min-w-0 break-words">{sourceQuote}</span>
            
</button>
          
)}
          
{status === 'unclear' && reason && <p className="mt-1.5 text-sm text-unclear-text">{reason}</p>}
          
{origin ? (
            
<p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold"><UserRound size={14} aria-hidden />{origin}</p>
          
) : (
            
status === 'confirmed' && (
              
<p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-confirmed"><BadgeCheck size={14} aria-hidden />Quote found in the message</p>
            
)
          
)}
        
</>
      
)}
    
</li>
  
)
}
