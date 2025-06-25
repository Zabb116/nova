import { useState, useEffect } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase'

export default function App() {
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [model, setModel] = useState('gpt-4')
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
    })
    return () => unsubscribe()
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    const email = e.target.email.value
    const password = e.target.password.value
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      alert('Login failed')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim()) return
    setLoading(true)
    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, model })
      })
      const data = await res.json()
      setResponse(data.reply)
    } catch {
      setResponse('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
        <form onSubmit={handleLogin} className="bg-gray-800 p-6 rounded shadow-lg flex flex-col gap-4">
          <h2 className="text-xl font-bold">Login to Nova</h2>
          <input name="email" type="email" placeholder="Email" className="p-2 rounded bg-gray-700 text-white" required />
          <input name="password" type="password" placeholder="Password" className="p-2 rounded bg-gray-700 text-white" required />
          <button className="bg-purple-600 hover:bg-purple-700 rounded py-2" type="submit">Login</button>
        </form>
      </div>
    )
  }

  return (
    <div className={`${theme === 'dark' ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-black text-white' : 'bg-white text-black'} min-h-screen p-4 flex flex-col items-center`}>
      {/* Header */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <img src="/nova-avatar.png" alt="Nova" className="w-12 h-12 rounded-full border border-white" />
          <h1 className="text-2xl font-bold">Nova</h1>
        </div>
        <div className="flex gap-2 items-center">
          <select value={model} onChange={(e) => setModel(e.target.value)} className="p-2 rounded bg-gray-800 text-white">
            <option value="gpt-3.5">GPT-3.5</option>
            <option value="gpt-4">GPT-4</option>
            <option value="gpt-4o">GPT-4o</option>
          </select>
          <button onClick={toggleTheme} className="px-3 py-1 rounded bg-gray-700 text-white hover:bg-gray-600">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button onClick={() => signOut(auth)} className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white">Logout</button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-2xl flex flex-col gap-4">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows="4"
          className="w-full p-3 rounded bg-gray-800 text-white border border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-400"
          placeholder="Ask Nova anything..."
        />
        <button
          type="submit"
          className="px-6 py-2 rounded bg-purple-600 hover:bg-purple-700 transition"
          disabled={loading}
        >
          {loading ? 'Thinking...' : 'Ask Nova'}
        </button>
      </form>

      {/* Chat Bubbles */}
      <div className="w-full max-w-2xl mt-6 space-y-4">
        {message && (
          <div className="bg-blue-600 text-white p-3 rounded-lg shadow self-end max-w-xl">{message}</div>
        )}
        {loading && (
          <div className="bg-purple-500 text-white p-3 rounded-lg shadow max-w-xl animate-pulse">Nova is thinking...</div>
        )}
        {!loading && response && (
          <div className="bg-gray-800 text-white p-3 rounded-lg shadow max-w-xl">{response}</div>
        )}
      </div>
    </div>
  )
}
