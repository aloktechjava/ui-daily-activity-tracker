import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function AiChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hi! I'm your productivity coach. Ask me anything about your activities — patterns, suggestions, or how your week is going." }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async e => {
    e.preventDefault()
    const question = input.trim()
    if (!question || loading) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: question }])
    setLoading(true)

    try {
      const { data } = await api.post('/ai/chat', { question })
      setMessages(prev => [...prev, { role: 'assistant', text: data.answer }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: "Sorry, I couldn't process that. Please try again."
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page chat-page">
      <nav className="breadcrumb"><Link to="/dashboard">← Dashboard</Link></nav>
      <h2>AI Coach</h2>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.role}`}>
            <p>{m.text}</p>
          </div>
        ))}
        {loading && (
          <div className="message assistant thinking"><p>Thinking…</p></div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="chat-input">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about your activities…"
          disabled={loading}
          autoFocus
        />
        <button type="submit" disabled={loading || !input.trim()}>Send</button>
      </form>
    </div>
  )
}
