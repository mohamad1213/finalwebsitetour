import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { fmt } from '../i18n'
import { useSite } from '../SiteContext'
import { ChatIcon } from './ui'

export default function Chatbot() {
  const { site, lang, t } = useSite()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([])
  const logRef = useRef(null)
  const inputRef = useRef(null)

  const welcomeMessage = {
    id: 'welcome',
    role: 'assistant',
    text: fmt(t.chat.welcome, { brand: site.brand_name }),
    suggestions: t.chat.suggestions,
    links: [],
  }

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0) return [welcomeMessage]
      if (prev.length === 1 && prev[0].id === 'welcome') return [welcomeMessage]
      return prev
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, site.brand_name])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [messages, busy, open])

  async function sendText(raw) {
    const text = (raw ?? input).trim()
    if (!text || busy) return
    setInput('')
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text }
    setMessages((prev) => [...prev, userMsg])
    setBusy(true)
    try {
      const res = await api.chat({ message: text, lang })
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          links: res.links || [],
          suggestions: res.suggestions || [],
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: t.chat.error,
          links: [],
          suggestions: t.chat.suggestions,
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendText()
  }

  function resetChat() {
    setMessages([welcomeMessage])
  }

  return (
    <>
      <button
        type="button"
        className="chat-fab"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t.chat.buttonLabel}
        title={t.chat.buttonLabel}
      >
        {open ? <span aria-hidden="true">×</span> : <ChatIcon size={24} />}
      </button>

      {open && (
        <section className="chat-box" role="dialog" aria-label={t.chat.title}>
          <header className="chat-header">
            <div>
              <strong>{t.chat.title}</strong>
              <small>{t.chat.subtitle}</small>
            </div>
            <div className="chat-header-actions">
              <button type="button" onClick={resetChat} title={t.chat.reset} aria-label={t.chat.reset}>↻</button>
              <button type="button" onClick={() => setOpen(false)} title={t.chat.close} aria-label={t.chat.close}>×</button>
            </div>
          </header>

          <div className="chat-log" ref={logRef}>
            {messages.map((m) => (
              <div key={m.id} className={`chat-turn ${m.role}`}>
                <p className={`bubble ${m.role}`}>{m.text}</p>
                {m.links?.length > 0 && (
                  <div className="chat-links">
                    {m.links.map((lk) =>
                      lk.to ? (
                        <Link key={lk.label} className="chat-link-pill" to={lk.to} onClick={() => setOpen(false)}>
                          {lk.label} →
                        </Link>
                      ) : (
                        <a
                          key={lk.label}
                          className="chat-link-pill"
                          href={lk.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {lk.label} ↗
                        </a>
                      )
                    )}
                  </div>
                )}
                {m.suggestions?.length > 0 && (
                  <div className="chat-suggestions">
                    {m.suggestions.map((sg) => (
                      <button key={sg} type="button" className="chat-chip" onClick={() => sendText(sg)}>
                        {sg}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="chat-turn assistant">
                <p className="bubble assistant">{t.chat.thinking}</p>
              </div>
            )}
          </div>

          <form className="chat-input" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              maxLength={500}
              aria-label={t.chat.placeholder}
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label={t.chat.send}>
              ➤
            </button>
          </form>
        </section>
      )}
    </>
  )
}
