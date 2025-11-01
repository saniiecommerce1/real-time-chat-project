import { useState } from 'react'
import reactLogo from './assets/react.svg'

import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <h1>Welcome to the Chat Application</h1>
      <p>Current count is: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment Count</button>
    </>
  )
}

export default App
