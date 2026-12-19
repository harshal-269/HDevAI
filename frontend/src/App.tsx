
import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Search,
  Sun,
  Moon,
  Trash2,
  Sparkles,
  Menu,
  X,
  ChevronDown,
  Command,
  Pencil,
} from 'lucide-react'

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

type Conversation = {
  id: number
  title: string
  messages: Message[]
}

const suggestions = [
  {
    title: 'Write something',
    description: 'Draft, rewrite, or improve your writing.',
    prompt: 'Help me write a professional email.',
    icon: '✎',
  },
  {
    title: 'Learn something',
    description: 'Understand complex topics with clarity.',
    prompt: 'Explain how artificial intelligence works.',
    icon: '◇',
  },
  {
    title: 'Build something',
    description: 'Explore ideas and solve coding problems.',
    prompt: 'Help me build a React application.',
    icon: '</>',
  },
  {
    title: 'Think through an idea',
    description: 'Brainstorm, plan, and explore possibilities.',
    prompt: 'Give me some innovative software project ideas.',
    icon: '↗',
  },
]

function extractAnswer(raw: string): string {
  try {
    const data = JSON.parse(raw)
    const parts = data?.candidates?.[0]?.content?.parts

    if (Array.isArray(parts)) {
      return parts
        .map((part: { text?: string }) => part.text || '')
        .filter(Boolean)
        .join('\n')
    }

    return raw
  } catch {
    return raw
  }
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<number | null>(null)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    return () => socketRef.current?.close()
  }, [])

  const startNewChat = () => {
    socketRef.current?.close()
    socketRef.current = null
    setMessages([])
    setInput('')
    setLoading(false)
    setActiveConversation(null)
    setMobileSidebar(false)
    textareaRef.current?.focus()
  }

  const saveConversation = (id: number, updatedMessages: Message[]) => {
    const firstMessage = updatedMessages.find((m) => m.role === 'user')
    const title = firstMessage?.content.slice(0, 42) || 'New conversation'

    setConversations((previous) => {
      const conversation: Conversation = {
        id,
        title,
        messages: updatedMessages,
      }

      if (previous.some((item) => item.id === id)) {
        return previous.map((item) => item.id === id ? conversation : item)
      }

      return [conversation, ...previous]
    })

    setActiveConversation(id)
  }

  const openConversation = (conversation: Conversation) => {
    socketRef.current?.close()
    socketRef.current = null
    setMessages(conversation.messages)
    setActiveConversation(conversation.id)
    setLoading(false)
    setMobileSidebar(false)
  }

  const deleteConversation = (id: number) => {
    setConversations((previous) => previous.filter((item) => item.id !== id))

    if (activeConversation === id) {
      startNewChat()
    }
  }

  const sendMessage = (value = input) => {
    const text = value.trim()

    if (!text || loading) return

    const conversationId = activeConversation ?? Date.now()

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: text,
    }

    const updatedMessages = [...messages, userMessage]

    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    const socket = new WebSocket('ws://localhost:8080/chat')
    socketRef.current = socket

    socket.onopen = () => socket.send(text)

    socket.onmessage = (event) => {
      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: extractAnswer(event.data) || 'No response received.',
      }

      const finalMessages = [...updatedMessages, assistantMessage]

      setMessages(finalMessages)
      saveConversation(conversationId, finalMessages)
      setLoading(false)
      socket.close()
    }

    socket.onerror = () => {
      const errorMessage: Message = {
        id: Date.now() + 2,
        role: 'assistant',
        content: 'Unable to connect. Please check that your HDevAI backend is running.',
      }

      const finalMessages = [...updatedMessages, errorMessage]

      setMessages(finalMessages)
      saveConversation(conversationId, finalMessages)
      setLoading(false)
    }

    socket.onclose = () => {
      setLoading(false)
      if (socketRef.current === socket) socketRef.current = null
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className={`app-shell ${darkMode ? 'dark' : 'light'}`}>
      {mobileSidebar && (
        <button
          className="sidebar-backdrop"
          onClick={() => setMobileSidebar(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'expanded' : 'collapsed'} ${mobileSidebar ? 'mobile-open' : ''}`}>
        <div className="sidebar-top">
          <button className="brand" onClick={startNewChat}>
            <span className="brand-icon"><Sparkles size={19} /></span>
            {sidebarOpen && <span className="brand-title">HDev<span>AI</span></span>}
          </button>

          <button
            className="sidebar-icon collapse-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle sidebar"
          >
            {sidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
          </button>

          <button className="sidebar-icon mobile-close" onClick={() => setMobileSidebar(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-navigation">
          <button className="nav-button primary-nav" onClick={startNewChat}>
            <Plus size={18} />
            {sidebarOpen && <span>New chat</span>}
            {sidebarOpen && <span className="shortcut">⌘ K</span>}
          </button>

          <button className="nav-button" title="Search chats">
            <Search size={18} />
            {sidebarOpen && <span>Search</span>}
          </button>
        </div>

        {sidebarOpen && (
          <div className="history-section">
            <div className="section-heading">RECENT</div>

            {conversations.length === 0 ? (
              <div className="empty-history">
                Your conversations will appear here.
              </div>
            ) : (
              <div className="history-list">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`history-row ${activeConversation === conversation.id ? 'active' : ''}`}
                  >
                    <button
                      className="history-title"
                      onClick={() => openConversation(conversation)}
                    >
                      <MessageSquare size={15} />
                      <span>{conversation.title}</span>
                    </button>

                    <button
                      className="history-delete"
                      onClick={() => deleteConversation(conversation.id)}
                      title="Delete conversation"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="sidebar-footer">
          <button className="nav-button" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            {sidebarOpen && <span>{darkMode ? 'Light appearance' : 'Dark appearance'}</span>}
          </button>

          <div className="profile">
            <div className="profile-avatar">H</div>
            {sidebarOpen && (
              <div className="profile-info">
                <span>HDevAI</span>
                <small>Personal workspace</small>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="top-header">
          <div className="header-left">
            <button className="mobile-menu" onClick={() => setMobileSidebar(true)}>
              <Menu size={20} />
            </button>

            <button className="model-button">
              HDevAI
              <span className="model-badge">2.0</span>
              <ChevronDown size={15} />
            </button>
          </div>

          <div className="header-right">
            <div className="status-label">
              <span className="status-dot" />
              Ready to assist
            </div>
          </div>
        </header>

        <div className="chat-viewport">
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-brand">
                <div className="welcome-logo"><Sparkles size={25} /></div>
                <div>
                  <div className="welcome-eyebrow">YOUR AI WORKSPACE</div>
                  <h1>Where should we start?</h1>
                </div>
              </div>

              <p className="welcome-description">
                Ask a question, explore an idea, or get help with your next project.
              </p>

              <div className="suggestion-grid">
                {suggestions.map((item) => (
                  <button
                    className="suggestion-card"
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                  >
                    <span className="suggestion-icon">{item.icon}</span>
                    <span className="suggestion-content">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages-container">
              {messages.map((message) => (
                <article className={`message-row ${message.role}`} key={message.id}>
                  {message.role === 'user' ? (
                    <div className="user-bubble">{message.content}</div>
                  ) : (
                    <div className="assistant-response">
                      <div className="assistant-identity">
                        <span className="assistant-logo"><Sparkles size={14} /></span>
                        <span>HDevAI</span>
                      </div>
                      <div className="response-text">{message.content}</div>
                    </div>
                  )}
                </article>
              ))}

              {loading && (
                <article className="message-row assistant">
                  <div className="assistant-response">
                    <div className="assistant-identity">
                      <span className="assistant-logo"><Sparkles size={14} /></span>
                      <span>HDevAI</span>
                    </div>
                    <div className="thinking-indicator">
                      <span /><span /><span />
                    </div>
                  </div>
                </article>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <footer className="input-footer">
          <div className="input-container">
            <div className="input-box">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value)
                  event.target.style.height = 'auto'
                  event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`
                }}
                onKeyDown={handleKeyDown}
                placeholder="Message HDevAI..."
                rows={1}
                disabled={loading}
              />

              <div className="input-controls">
                <div className="input-left">
                  <span className="input-hint">Shift + Enter for a new line</span>
                </div>

                <button
                  className="submit-button"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  title="Send message"
                >
                  <ArrowUp size={19} />
                </button>
              </div>
            </div>

            <p className="input-disclaimer">
              HDevAI may produce inaccurate information. Verify important details.
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
