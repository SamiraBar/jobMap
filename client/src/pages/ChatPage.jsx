// client/src/pages/ChatPage.jsx
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'
import useAuthStore from '../store/authStore'

export default function ChatPage() {
  const { threadId } = useParams()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const user = useAuthStore(s => s.user)
  const navigate = useNavigate()
  const bottomRef = useRef()

  const loadMessages = () => {
    api.get(`/chats/${threadId}/messages`).then(r => setMessages(r.data)).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { loadMessages() }, [threadId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!text.trim()) return
    setSending(true)
    try {
      const { data } = await api.post(`/chats/${threadId}/messages`, { text })
      setMessages(prev => [...prev, data])
      setText('')
    } catch (e) {
      console.error(e)
    } finally {
      setSending(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(100vh-56px)] max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100 sticky top-0">
        <button onClick={() => navigate('/app/chat')} className="text-gray-400 hover:text-indigo-600">←</button>
        <span className="font-semibold text-gray-800">Переписка</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 text-sm py-10">Начните переписку</div>
        )}
        {messages.map(m => {
          const isMe = m.sender?._id === user?._id || m.sender === user?._id
          return (
            <div key={m._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMe ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'}`}>
                {!isMe && <p className="text-xs font-medium mb-1 text-indigo-600">{m.sender?.name}</p>}
                <p className="text-sm">{m.text}</p>
                <p className={`text-xs mt-1 ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                  {new Date(m.createdAt).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-100 p-3 flex gap-2">
        <textarea
          rows={1}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Напишите сообщение..."
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <button
          onClick={send}
          disabled={sending || !text.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white px-4 py-2 rounded-xl transition-colors text-sm font-medium"
        >
          {sending ? '...' : '→'}
        </button>
      </div>
    </div>
  )
}
