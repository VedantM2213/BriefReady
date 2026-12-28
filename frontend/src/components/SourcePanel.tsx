import { ArrowDown } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Requirement } from '../types'
export type Selection = { id: string; click: number }
type Props = {
  
message: string
  
requirements: Requirement[]
  
selection: Selection | null
  
onSelect: (id: string) => void
  
onBack: () => void
}
const LINES = {
  
confirmed: 'border-b-2 border-confirmed',
  
unclear: 'border-b-2 border-dashed border-unclear',
}
const FILLS = {
  
confirmed: 'bg-linear-to-r from-confirmed-mark to-confirmed-mark',
  
unclear: 'bg-linear-to-r from-unclear-mark to-unclear-mark',
}
// Cut the message wherever a quote starts or ends, so overlapping quotes also work.
function cutIntoPieces(message: string, cited: Requirement[]) {
  
const characters = Array.from(message)
  
const cuts = new Set([0, characters.length])
  
cited.forEach((r) => cuts.add(r.sourceStart!).add(r.sourceEnd!))
  
const places = [...cuts].sort((a, b) => a - b)
  
return places.slice(0, -1).map((start, i) => ({
    
start,
    
text: characters.slice(start, places[i + 1]).join(''),
    
owners: cited.filter((r) => r.sourceStart! <= start && r.sourceEnd! >= places[i + 1]),
  
}))
}
export default function SourcePanel({ message, requirements, selection, onSelect, onBack }: Props) {
  
const activeMark = useRef<HTMLSpanElement>(null)
  
const cited = requirements.filter((r) => r.sourceQuote !== null && r.sourceStart !== null)
  
const active = cited.find((r) => r.id === selection?.id)
  
const pieces = cutIntoPieces(message, cited)
  
const firstActive = pieces.findIndex((piece) => active && piece.owners.includes(active))
  
useEffect(() => {
    
const isWide = window.matchMedia('(min-width: 1024px)').matches
    
activeMark.current?.scrollIntoView({ block: isWide ? 'nearest' : 'center', behavior: 'smooth' })
  
}, [selection])
  
return (
    
<section aria-labelledby="source-heading" className="border-b border-line lg:border-r lg:border-b-0">
      
<div className="lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:flex-col">
        
<div className="border-b border-line px-4 py-4 sm:px-6">
          
<h2 id="source-heading" className="text-sm font-extrabold">01 / SOURCE MESSAGE</h2>
          
<p className="mt-0.5 text-sm text-soft">Original message · Preserved</p>
        
</div>
        
<div className="p-4 sm:p-6 lg:overflow-y-auto">
          
<p className="rounded-md border border-line bg-page px-4 py-4 font-source text-lg leading-10 break-words whitespace-pre-wrap sm:px-6 sm:py-5 sm:text-xl sm:leading-11">
            
{pieces.map((piece, i) => {
              
const owner = active && piece.owners.includes(active) ? active : piece.owners[0]
              
if (!owner || owner.status === 'missing') return <span key={piece.start}>{piece.text}</span>
              
const isActive = owner === active
              
return (
                
<span
                  
// A new key on every click makes the animation play again.
                  
key={isActive ? `${piece.start}-${selection?.click}` : piece.start}
                  
ref={i === firstActive ? activeMark : undefined}
                  
role="button"
                  
tabIndex={0}
                  
aria-pressed={isActive}
                  
title="Show the requirement for these words"
                  
onClick={() => onSelect(owner.id)}
                  
onKeyDown={(event) => {
                    
if (event.key !== 'Enter' && event.key !== ' ') return
                    
event.preventDefault()
                    
onSelect(owner.id)
                  
}}
                  
className={`cursor-pointer pb-0.5 ${LINES[owner.status]} ${
                    
isActive ? `evidence-active animate-evidence font-medium ${FILLS[owner.status]}` : 'hover:bg-line/60'
                  
}`}
                
>
                  
{piece.text}
                
</span>
              
)
            
})}
          
</p>
          
<p aria-live="polite" className="mt-4 min-h-10 text-sm text-soft">
            
{active ? (
              
<>Evidence for <strong className="text-ink">{active.description || active.title}</strong></>
            
) : (
              
'Select a quotation to see the exact words here.'
            
)}
          
</p>
          
{active && (
            
<button type="button" className="button w-full lg:hidden" onClick={onBack}>
              
<ArrowDown size={16} aria-hidden />
              
Back to the requirement
            
</button>
          
)}
        
</div>
      
</div>
    
</section>
  
)
}
