import { describe, getDeliverables, getOrigin } from '../briefTools'
import type { Requirement } from '../types'
type Props = { requirements: Requirement[]; onChange: (requirement: Requirement) => void }
export default function Deliverables({ requirements, onChange }: Props) {
  
const deliverables = getDeliverables(requirements)
  
const open = requirements.filter((r) => r.status !== 'confirmed').length
  
return (
    
<section aria-labelledby="deliverables-heading" className="panel">
      
<div className="border-b border-line px-4 py-4 sm:px-6">
        
<h2 id="deliverables-heading" className="text-sm font-extrabold">03 / PROJECT DELIVERABLES</h2>
        
<p className="mt-0.5 text-sm text-soft">Confirmed scope only.</p>
      
</div>
      
{deliverables.length === 0 && (
        
<p className="px-4 py-4 text-sm sm:px-6">No confirmed deliverables yet. Send the questions to your client first.</p>
      
)}
      
<ul className="divide-y divide-line">
        
{deliverables.map((item) => (
          
<li key={item.id}>
            
<label className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 hover:bg-page sm:px-6">
              
<input type="checkbox" className="size-5 shrink-0 accent-confirmed" checked={item.delivered} onChange={() => onChange({ ...item, delivered: !item.delivered })} />
              
<span className={`min-w-0 text-[15px] break-words ${item.delivered ? 'text-soft line-through' : 'font-medium'}`}>{describe(item)}</span>
              
{getOrigin(item) && <span className="ml-auto max-w-32 shrink-0 text-right text-xs text-soft sm:max-w-none">{getOrigin(item)}</span>}
            
</label>
          
</li>
        
))}
      
</ul>
      
{open > 0 && (
        
<p className="border-t border-line px-4 py-3 text-sm text-soft sm:px-6">
          
{open} open {open === 1 ? 'point is' : 'points are'} still to be confirmed and not included here.
        
</p>
      
)}
    
</section>
  
)
}
