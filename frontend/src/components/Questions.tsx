import { Copy } from 'lucide-react'
import { useState } from 'react'
import { getQuestions, MAX_QUESTIONS } from '../briefTools'
import type { Requirement } from '../types'
type Props = {
  
requirements: Requirement[]
  
onChange: (oldQuestion: string, newQuestion: string) => void
  
onCopy: () => void
}
function QuestionField({ question, number, onSave }: { question: string; number: number; onSave: (text: string) => void }) {
  
const [text, setText] = useState(question)
  
function save() {
    
const cleaned = text.trim().replace(/\s+/g, ' ')
    
setText(cleaned || question)
    
if (cleaned && cleaned !== question) onSave(cleaned)
  
}
  
return (
    
<textarea
      
aria-label={`Question ${number}`}
      
className="field field-sizing-content min-h-11 resize-none py-2.5 sm:text-[15px]"
      
rows={1}
      
value={text}
      
onChange={(event) => setText(event.target.value)}
      
onBlur={save}
    
/>
  
)
}
export default function Questions({ requirements, onChange, onCopy }: Props) {
  
const { now, later } = getQuestions(requirements)
  
return (
    
<section aria-labelledby="questions-heading" className="panel">
      
<div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-6">
        
<div>
          
<h2 id="questions-heading" className="text-sm font-extrabold">04 / QUESTIONS TO CLARIFY</h2>
          
<p className="mt-0.5 text-sm text-soft">{MAX_QUESTIONS} questions maximum. Click one to edit it.</p>
        
</div>
        
<button type="button" className="button max-sm:w-full" onClick={onCopy} disabled={now.length === 0}>
          
<Copy size={16} aria-hidden />Copy questions
        
</button>
      
</div>
      
{now.length === 0 ? (
        
<p className="px-4 py-4 text-sm sm:px-6">No open questions. Every point is confirmed.</p>
      
) : (
        
<ol className="space-y-2 px-4 py-4 sm:px-6">
          
{now.map((requirement, i) => (
            
<li key={requirement.id} className="flex items-start gap-3">
              
<span className="w-4 shrink-0 pt-2.5 text-sm font-bold text-soft" aria-hidden>{i + 1}</span>
              
<QuestionField
                
key={requirement.question}
                
number={i + 1}
                
question={requirement.question!}
                
onSave={(text) => onChange(requirement.question!, text)}
              
/>
            
</li>
          
))}
        
</ol>
      
)}
      
{later.length > 0 && (
        
<details className="border-t border-line px-4 py-2 text-sm sm:px-6">
          
<summary className="cursor-pointer py-1.5 font-semibold text-soft">{later.length} more for your next message</summary>
          
<ul className="list-disc pb-2 pl-5 text-soft">
            
{later.map((requirement) => <li key={requirement.id}>{requirement.question}</li>)}
          
</ul>
        
</details>
      
)}
    
</section>
  
)
}
