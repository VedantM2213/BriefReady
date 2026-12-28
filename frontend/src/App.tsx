import { useEffect, useState } from 'react'
import { analyseMessage } from './api'
import PasteScreen from './components/PasteScreen'
import Workspace from './components/Workspace'
import { deleteBrief, loadBrief, saveBrief } from './storage'
import type { Brief } from './types'
export default function App() {
  
const [brief, setBrief] = useState<Brief | null>(loadBrief)
  
const [message, setMessage] = useState('')
  
const [loading, setLoading] = useState(false)
  
const [error, setError] = useState<string | null>(null)
  
useEffect(() => {
    
if (brief) saveBrief(brief)
  
}, [brief])
  
async function analyse() {
    
setLoading(true)
    
setError(null)
    
try {
      
setBrief(await analyseMessage(message))
      
window.scrollTo(0, 0)
    
} catch (problem) {
      
setError(problem instanceof Error ? problem.message : 'Something went wrong. Please try again.')
    
} finally {
      
setLoading(false)
    
}
  
}
  
function startOver() {
    
deleteBrief()
    
setBrief(null)
    
setMessage('')
  
}
  
if (brief) return <Workspace brief={brief} onChange={setBrief} onStartOver={startOver} />
  
return <PasteScreen message={message} loading={loading} error={error} onChange={setMessage} onSubmit={analyse} />
}
