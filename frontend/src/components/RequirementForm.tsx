import { useId, useState } from 'react'
import { STATUSES } from '../briefTools'
import { findQuote } from '../evidence'
import type { Status } from '../types'
export type FormValues = { title: string; description: string; quote: string; status: Status }
type Props = {
  
message: string
  
values: FormValues
  
chooseStatus?: boolean
  
needsDetail?: boolean
  
saveLabel: string
  
onSave: (values: FormValues) => void
  
onCancel: () => void
}
export default function RequirementForm({ message, values, chooseStatus, needsDetail, saveLabel, onSave, onCancel }: Props) {
  
const [draft, setDraft] = useState(values)
  
const [quoteError, setQuoteError] = useState(false)
  
const errorId = useId()
  
function change(part: Partial<FormValues>) {
    
setDraft({ ...draft, ...part })
    
setQuoteError(false)
  
}
  
function save(event: React.FormEvent) {
    
event.preventDefault()
    
const quote = draft.status === 'missing' ? '' : draft.quote.trim()
    
if (quote && !findQuote(message, quote)) {
      
setQuoteError(true)
      
return
    
}
    
onSave({ ...draft, title: draft.title.trim(), description: draft.description.trim(), quote })
  
}
  
return (
    
<form onSubmit={save} className="space-y-3" onKeyDown={(event) => event.key === 'Escape' && onCancel()}>
      
<div className="grid gap-3 sm:grid-cols-2">
        
<label className="text-sm font-semibold">
          
Requirement
          
<input className="field mt-1 font-normal" value={draft.title} onChange={(e) => change({ title: e.target.value })} required autoFocus />
        
</label>
        
<label className="text-sm font-semibold">
          
Detail
          
<input className="field mt-1 font-normal" value={draft.description} onChange={(e) => change({ description: e.target.value })} required={needsDetail} />
        
</label>
      
</div>
      
{chooseStatus && (
        
<label className="block text-sm font-semibold">
          
Label
          
<select className="field mt-1 min-h-11 font-normal" value={draft.status} onChange={(e) => change({ status: e.target.value as Status })}>
            
{Object.entries(STATUSES).map(([value, { name }]) => <option key={value} value={value}>{name}</option>)}
          
</select>
        
</label>
      
)}
      
{draft.status !== 'missing' && (
        
<label className="block text-sm font-semibold">
          
Client's exact words <span className="font-normal text-soft">(optional)</span>
          
<input
            
className="field mt-1 font-source font-normal"
            
value={draft.quote}
            
onChange={(e) => change({ quote: e.target.value })}
            
aria-invalid={quoteError}
            
aria-describedby={quoteError ? errorId : undefined}
          
/>
        
</label>
      
)}
      
{quoteError && (
        
<p id={errorId} role="alert" className="text-sm font-medium text-missing">
          
These words are not in the client's message. Copy them exactly, or leave this empty.
        
</p>
      
)}
      
<div className="flex gap-2">
        
<button type="submit" className="button-dark">{saveLabel}</button>
        
<button type="button" className="button" onClick={onCancel}>Cancel</button>
      
</div>
    
</form>
  
)
}
