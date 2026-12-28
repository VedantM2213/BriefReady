import { CircleCheck, TriangleAlert } from 'lucide-react'
import { useEffect } from 'react'
export type ToastMessage = { id: number; text: string; failed?: boolean; undo?: () => void }
type Props = { toast: ToastMessage | null; onClose: () => void }
export default function Toast({ toast, onClose }: Props) {
  
useEffect(() => {
    
if (!toast) return
    
const timer = setTimeout(onClose, toast.undo ? 7000 : 3000)
    
return () => clearTimeout(timer)
  
}, [toast, onClose])
  
const Icon = toast?.failed ? TriangleAlert : CircleCheck
  
return (
    
<div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-20 flex justify-center">
      
{toast && (
        
<div className="pointer-events-auto flex min-h-11 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-surface shadow-md">
          
<Icon size={16} aria-hidden />
          
{toast.text}
          
{toast.undo && (
            
<button
              
type="button"
              
className="min-h-11 px-2 font-bold underline underline-offset-4 focus-visible:outline-surface"
              
onClick={() => {
                
toast.undo?.()
                
onClose()
              
}}
            
>
              
Undo
            
</button>
          
)}
        
</div>
      
)}
    
</div>
  
)
}
