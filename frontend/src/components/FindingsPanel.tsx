import { Plus } from 'lucide-react'
import { useState } from 'react'
import { askAbout } from '../evidence'
import type { RejectedPoint, Requirement, Status } from '../types'
import RequirementCard from './RequirementCard'
import RequirementForm, { type FormValues } from './RequirementForm'
import StatusBadge from './StatusBadge'
const GROUPS: { status: Status; help: string; empty: string }[] = [
  
{ status: 'confirmed', help: 'Quoted, or confirmed by you', empty: 'Nothing is confirmed yet.' },
  
{ status: 'unclear', help: 'Mentioned, but needs clarification', empty: 'Nothing is unclear.' },
  
{ status: 'missing', help: 'Not mentioned, so nothing is filled in', empty: 'Nothing is missing.' },
]
type Props = {
  
message: string
  
requirements: Requirement[]
  
rejected: RejectedPoint[]
  
selectedId: string | null
  
onSelect: (id: string) => void
  
onAdd: (requirement: Requirement) => void
  
onChange: (requirement: Requirement) => void
  
onDelete: (requirement: Requirement) => void
}
export default function FindingsPanel({ message, requirements, rejected, selectedId, onSelect, onAdd, onChange, onDelete }: Props) {
  
const [adding, setAdding] = useState(false)
  
function add(values: FormValues) {
    
onAdd({
      
id: crypto.randomUUID(),
      
category: 'other',
      
title: values.title,
      
description: values.description,
      
status: values.status,
      
sourceQuote: values.quote || null,
      
sourceStart: null,
      
sourceEnd: null,
      
sourceType: 'user',
      
reason: values.status === 'unclear' ? 'You marked this as unclear.' : null,
      
question: values.status === 'confirmed' ? null : askAbout(values.description || values.title),
      
priority: 12,
      
confirmedByUser: values.status === 'confirmed',
      
editedByUser: false,
      
delivered: false,
    
})
    
setAdding(false)
  
}
  
return (
    
<section aria-labelledby="findings-heading" className="min-w-0">
      
<div className="border-b border-line px-4 py-4 sm:px-6">
        
<h2 id="findings-heading" className="text-sm font-extrabold">02 / EXTRACTED REQUIREMENTS</h2>
        
<p className="mt-0.5 text-sm text-soft">Every confirmed detail is backed by the client's original words.</p>
      
</div>
      
{GROUPS.map(({ status, help, empty }) => {
        
const group = requirements.filter((r) => r.status === status)
        
return (
          
<section key={status} aria-label={status} className="border-b border-line">
            
<h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-page px-4 py-2 font-sans text-sm sm:px-6">
              
<StatusBadge status={status} />
              
<span className="text-soft">{help}</span>
              
<span className="ml-auto font-bold">{group.length}</span>
            
</h3>
            
{group.length === 0 ? (
              
<p className="px-4 py-3 text-sm text-soft sm:px-6">{empty}</p>
            
) : (
              
<ul className="divide-y divide-line">
                
{group.map((requirement) => (
                  
<RequirementCard
                    
key={requirement.id}
                    
requirement={requirement}
                    
message={message}
                    
selected={requirement.id === selectedId}
                    
onSelect={() => onSelect(requirement.id)}
                    
onChange={onChange}
                    
onDelete={() => onDelete(requirement)}
                  
/>
                
))}
              
</ul>
            
)}
          
</section>
        
)
      
})}
      
<div className="px-4 py-4 sm:px-6">
        
{adding ? (
          
<RequirementForm
            
message={message}
            
values={{ title: '', description: '', quote: '', status: 'confirmed' }}
            
chooseStatus
            
saveLabel="Add requirement"
            
onSave={add}
            
onCancel={() => setAdding(false)}
          
/>
        
) : (
          
<button type="button" className="button w-full border-dashed sm:w-auto" onClick={() => setAdding(true)}>
            
<Plus size={16} aria-hidden />Add a requirement
          
</button>
        
)}
        
{rejected.length > 0 && (
          
<details className="mt-4 text-sm">
            
<summary className="cursor-pointer py-2 font-semibold">
              
Left out for having no proof: {rejected.length}
            
</summary>
            
<p className="text-soft">The AI suggested these, but its quotes are not in the client's message.</p>
            
<ul className="mt-1 list-disc pl-5">
              
{rejected.map((point, i) => <li key={i}>{point.text}</li>)}
            
</ul>
          
</details>
        
)}
      
</div>
    
</section>
  
)
}
