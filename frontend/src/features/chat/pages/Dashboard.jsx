import React, { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router'
import { useChat } from '../hooks/useChat'
import { useAuth } from '../../auth/hook/useAuth'
import remarkGfm from 'remark-gfm'


const Dashboard = () => {
  const chat = useChat()
  const auth = useAuth()
  const navigate = useNavigate()
  const [ chatInput, setChatInput ] = useState('')
  const chats = useSelector((state) => state.chat.chats)
  const currentChatId = useSelector((state) => state.chat.currentChatId)
  const error = useSelector((state) => state.chat.error)
  const isLoading = useSelector((state) => state.chat.isLoading)
  const user = useSelector((state) => state.auth.user)
  const currentMessages = chats[ currentChatId ]?.messages || []
  const showTyping = isLoading && currentMessages.at(-1)?.role === 'user'
  const chatList = Object.values(chats)
  const suggestedPrompts = [
    'Summarize React hooks',
    'Plan my study routine',
    'Debug this API error',
    'Give me project ideas',
  ]

  useEffect(() => {
    chat.initializeSocketConnection()
    chat.handleGetChats()
  }, [ chat ])

  const handleSubmitMessage = (event) => {
    event.preventDefault()

    const trimmedMessage = chatInput.trim()
    if (!trimmedMessage) {
      return
    }

    chat.handleSendMessage({ message: trimmedMessage, chatId: currentChatId })
    setChatInput('')
  }

  const openChat = (chatId) => {
    chat.handleOpenChat(chatId,chats)
  }

  const handleDeleteChat = (event, chatId) => {
    event.stopPropagation()
    chat.handleDeleteChat(chatId)
  }

  const handleLogout = async () => {
    const success = await auth.handleLogout()

    if (success) {
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className='h-screen w-full overflow-hidden bg-[#07090f] bg-[radial-gradient(circle_at_top_left,rgba(49,184,198,0.22),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(244,114,182,0.14),transparent_34%),#07090f] p-3 text-white sm:p-4 lg:p-5'>
      <section className='mx-auto grid h-full w-full max-w-[1500px] grid-rows-[auto_minmax(0,1fr)] gap-3 lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-1 lg:gap-5'>
        <aside className='flex min-h-0 flex-col rounded-[28px] border border-white/12 bg-[#0b1017]/88 p-3 shadow-2xl shadow-black/35 backdrop-blur-xl sm:p-4 lg:h-full'>
          <div className='mb-4 flex items-center justify-between gap-3'>
            <div>
              <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#31b8c6]'>Ask better</p>
              <h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>AI Answer Engine</h1>
            </div>
            <button
              type='button'
              onClick={chat.handleStartNewChat}
              className='grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#31b8c6]/30 bg-[#31b8c6] text-xl font-semibold text-zinc-950 shadow-lg shadow-[#31b8c6]/20 transition hover:scale-105 hover:bg-[#62dce5]'
              title='New chat'
            >
              +
            </button>
          </div>

          <div className='messages -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1'>
            {chatList.length === 0 && (
              <div className='min-w-56 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white/45 lg:min-w-0'>
                No conversations yet
              </div>
            )}

            {chatList.map((chat) => (
              <div
                key={chat.id}
                className={`group flex min-w-56 max-w-72 items-center gap-2 rounded-2xl border p-1 transition hover:-translate-y-0.5 hover:border-[#31b8c6] hover:bg-white/10 lg:w-full lg:min-w-0 lg:max-w-none ${currentChatId === chat.id
                  ? 'border-[#31b8c6] bg-[#31b8c6]/15 shadow-lg shadow-[#31b8c6]/10'
                  : 'border-white/20 bg-white/[0.03]'
                }`}
              >
                <button
                  onClick={()=>{openChat(chat.id)}}
                  type='button'
                  className='min-w-0 flex-1 px-2 py-2 text-left text-sm font-semibold text-white/90'
                >
                  <span className='line-clamp-2'>{chat.title}</span>
                </button>
                <button
                  type='button'
                  onClick={(event) => handleDeleteChat(event, chat.id)}
                  className='grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-red-300/15 bg-red-400/0 text-base text-white/35 opacity-100 transition hover:border-red-300/35 hover:bg-red-400/15 hover:text-red-100 lg:opacity-0 lg:group-hover:opacity-100'
                  title='Delete chat'
                  aria-label={`Delete ${chat.title}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className='mt-4 hidden rounded-3xl border border-white/10 bg-white/[0.04] p-3 lg:block'>
            <p className='text-xs font-semibold uppercase tracking-[0.18em] text-white/35'>Signed in</p>
            <p className='mt-1 truncate text-sm font-semibold text-white/85'>{user?.username || user?.email || 'User'}</p>
            <button
              type='button'
              onClick={handleLogout}
              className='mt-3 w-full rounded-2xl border border-red-300/20 bg-red-400/10 px-4 py-2.5 text-sm font-semibold text-red-100 transition hover:border-red-200/40 hover:bg-red-400/15'
            >
              Logout
            </button>
          </div>
        </aside>

        <section className='grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-3 lg:gap-4'>

          <header className='flex items-center justify-between gap-3 rounded-[28px] border border-white/12 bg-[#0b1017]/78 px-4 py-3 shadow-xl shadow-black/20 backdrop-blur-xl sm:px-5'>
            <div className='min-w-0'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40'>Live assistant</p>
              <h2 className='truncate text-lg font-semibold text-white sm:text-xl'>{currentChatId ? chats[ currentChatId ]?.title : 'Start a fresh conversation'}</h2>
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              <div className='rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-100'>
                Online
              </div>
              <button
                type='button'
                onClick={handleLogout}
                className='rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white/65 transition hover:border-red-300/30 hover:bg-red-400/10 hover:text-red-100 lg:hidden'
              >
                Logout
              </button>
            </div>
          </header>

          <div className='messages min-h-0 space-y-4 overflow-y-auto rounded-[28px] border border-white/8 bg-[#0b1017]/38 p-3 shadow-inner shadow-black/20 sm:p-4 lg:p-5'>
            {error && (
              <div className='mx-auto w-fit max-w-[82%] rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100'>
                {error}
              </div>
            )}

            {currentMessages.length === 0 && !error && (
              <div className='flex min-h-full flex-col items-center justify-center px-2 py-8 text-center sm:px-4'>
                <div className='mb-5 grid h-16 w-16 place-items-center rounded-[24px] border border-[#31b8c6]/40 bg-[#31b8c6]/10 text-2xl font-black text-[#31b8c6] shadow-2xl shadow-[#31b8c6]/20 sm:h-20 sm:w-20 sm:rounded-[28px] sm:text-3xl'>
                  AI
                </div>
                <h2 className='max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl'>
                  Ask something worth chasing.
                </h2>
                <p className='mt-3 max-w-lg text-sm leading-6 text-white/55 sm:text-base sm:leading-7'>
                  Pick a prompt or type your own. Your first message will create a new conversation instantly.
                </p>
                <div className='mt-7 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2'>
                  {suggestedPrompts.map((prompt) => (
                    <button
                      type='button'
                      key={prompt}
                      onClick={() => setChatInput(prompt)}
                      className='rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-left text-sm font-semibold text-white/85 transition hover:-translate-y-0.5 hover:border-[#31b8c6] hover:bg-[#31b8c6]/10'
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentMessages.map((message, index) => (
              <div
                key={message.id || `${message.role}-${index}`}
                className={`message-pop min-w-0 max-w-[92%] rounded-[24px] px-4 py-3 text-sm leading-7 shadow-lg sm:max-w-[86%] md:text-base lg:max-w-[78%] ${message.role === 'user'
                    ? 'ml-auto rounded-br-md border border-[#31b8c6]/30 bg-[#31b8c6]/15 text-white shadow-[#31b8c6]/5'
                    : 'mr-auto rounded-bl-md border border-white/10 bg-white/[0.04] text-white/90 shadow-black/20'
                  }`}
              >
                {message.role === 'user' ? (
                  <p>{message.content}</p>
                ) : (
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p className='mb-3 break-words last:mb-0'>{children}</p>,
                      ul: ({ children }) => <ul className='mb-3 list-disc space-y-1 pl-5'>{children}</ul>,
                      ol: ({ children }) => <ol className='mb-3 list-decimal space-y-1 pl-5'>{children}</ol>,
                      code: ({ children }) => <code className='break-words rounded-lg bg-white/10 px-1.5 py-0.5 text-[0.92em] text-[#ffe1e1]'>{children}</code>,
                      pre: ({ children }) => <pre className='mb-3 max-w-full overflow-x-auto rounded-2xl bg-black/35 p-3 text-sm leading-6'>{children}</pre>
                    }}
                    remarkPlugins={[remarkGfm]}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
            ))}

            {showTyping && (
              <div className='message-pop mr-auto flex w-fit items-center gap-2 rounded-[24px] rounded-bl-md border border-white/10 bg-white/[0.04] px-4 py-3 text-white/70 shadow-lg shadow-black/20'>
                <span className='h-2 w-2 animate-bounce rounded-full bg-[#31b8c6] [animation-delay:-0.2s]'></span>
                <span className='h-2 w-2 animate-bounce rounded-full bg-pink-300 [animation-delay:-0.1s]'></span>
                <span className='h-2 w-2 animate-bounce rounded-full bg-amber-200'></span>
              </div>
            )}
          </div>

          <footer className='rounded-[28px] border border-white/12 bg-[#0b1017]/88 p-3 shadow-2xl shadow-black/35 backdrop-blur-xl sm:p-4'>
            <form onSubmit={handleSubmitMessage} className='flex flex-col gap-3 md:flex-row'>
              <input
                type='text'
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder='Type your message...'
                className='min-h-12 w-full rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-base text-white outline-none transition placeholder:text-white/35 focus:border-[#31b8c6] focus:bg-white/[0.07]'
              />
              <button
                type='submit'
                disabled={!chatInput.trim()}
                className='min-h-12 rounded-2xl border border-[#31b8c6]/50 bg-[#31b8c6] px-6 py-3 text-base font-semibold text-zinc-950 shadow-lg shadow-[#31b8c6]/20 transition hover:scale-[1.02] hover:bg-[#5ad4de] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-white/35 disabled:shadow-none md:min-w-32'
              >
                {isLoading ? 'Thinking' : 'Send'}
              </button>
            </form>
          </footer>
        </section>
      </section>
    </main>
  )
}

export default Dashboard
