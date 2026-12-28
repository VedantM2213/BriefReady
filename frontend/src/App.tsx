import { useState } from 'react'
import PasteScreen from './components/PasteScreen'

// Temporary: shows only the first screen. Step 15 replaces this file.
export default function App() {
  const [message, setMessage] = useState('')
  return <PasteScreen message={message} loading={false} error={null} onChange={setMessage} onSubmit={() => {}} />
}