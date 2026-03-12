import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { aiAPI } from '../services/api'
import { FiSend, FiMic, FiMicOff, FiVolume2, FiVolumeX, FiTrash2 } from 'react-icons/fi'

function Chatbot() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    // Load chat history
    loadChatHistory()
    
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        setListening(false)
      }
      
      recognitionRef.current.onerror = () => {
        setListening(false)
      }
      
      recognitionRef.current.onend = () => {
        setListening(false)
      }
    }
    
    return () => {
      // Cleanup speech synthesis
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  async function loadChatHistory() {
    try {
      const response = await aiAPI.getChatHistory(20)
      if (response.data.length > 0) {
        const history = response.data.map(chat => [
          { role: 'user', content: chat.message },
          { role: 'assistant', content: chat.response }
        ]).flat()
        setMessages(history)
      } else {
        // Welcome message
        setMessages([
          {
            role: 'assistant',
            content: getWelcomeMessage()
          }
        ])
      }
    } catch (error) {
      console.error('Failed to load chat history:', error)
      setMessages([
        {
          role: 'assistant',
          content: getWelcomeMessage()
        }
      ])
    }
  }

  function getWelcomeMessage() {
    return "Hello! I'm your AI learning tutor. I can help you:\n\n📚 Explain any concept in simple words\n❓ Answer your questions\n💡 Give examples to understand better\n🎯 Help with homework\n\nWhat would you like to learn today?"
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!input.trim() || loading) return
    
    const userMessage = input.trim()
    setInput('')
    
    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)
    
    try {
      const response = await aiAPI.chat(userMessage, user?.language || 'en')
      
      // Add assistant response
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.response 
      }])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I'm sorry, I couldn't process your request. Please try again." 
      }])
    } finally {
      setLoading(false)
    }
  }

  function toggleVoiceInput() {
    if (!recognitionRef.current) {
      alert('Voice input is not supported in this browser')
      return
    }
    
    if (listening) {
      recognitionRef.current.stop()
    } else {
      recognitionRef.current.start()
      setListening(true)
    }
  }

  function speakMessage(text) {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser')
      return
    }
    
    // Stop any current speech
    window.speechSynthesis.cancel()
    
    if (speaking) {
      setSpeaking(false)
      return
    }
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = user?.language === 'hi' ? 'hi-IN' : 'en-US'
    utterance.rate = 0.9
    
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    
    window.speechSynthesis.speak(utterance)
  }

  function clearChat() {
    setMessages([
      { role: 'assistant', content: getWelcomeMessage() }
    ])
  }

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">AI Tutor 🤖</h1>
          <p className="text-gray-500 text-sm">Ask me anything!</p>
        </div>
        
        <button
          onClick={clearChat}
          className="p-2 text-gray-500 hover:text-red-500 transition-colors"
          title="Clear chat"
        >
          <FiTrash2 className="text-xl" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-gray-50 rounded-lg">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-4 rounded-lg ${
                message.role === 'user'
                  ? 'bg-primary text-white'
                  : 'bg-white border border-gray-200 text-gray-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              
              {message.role === 'assistant' && (
                <button
                  onClick={() => speakMessage(message.content)}
                  className={`mt-2 p-1 rounded ${
                    speaking 
                      ? 'bg-primary text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={speaking ? 'Stop speaking' : 'Listen'}
                >
                  {speaking ? <FiVolumeX className="text-sm" /> : <FiVolume2 className="text-sm" />}
                </button>
              )}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 p-4 rounded-lg">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            'What is photosynthesis?',
            'Explain gravity',
            'How does math help in daily life?',
            'Tell me about India'
          ].map((suggestion, index) => (
            <button
              key={index}
              onClick={() => setInput(suggestion)}
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:bg-gray-50 hover:border-primary transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <button
          type="button"
          onClick={toggleVoiceInput}
          className={`p-3 rounded-lg transition-colors ${
            listening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title={listening ? 'Stop recording' : 'Voice input'}
        >
          {listening ? <FiMicOff className="text-xl" /> : <FiMic className="text-xl" />}
        </button>
        
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question here..."
          className="input flex-1"
          disabled={loading}
        />
        
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="btn-primary px-4"
        >
          <FiSend className="text-xl" />
        </button>
      </form>

      {/* Language hint */}
      <p className="text-center text-xs text-gray-400 mt-2">
        Tip: You can ask questions in Hindi, Telugu, Tamil, Kannada, or English!
      </p>
    </div>
  )
}

export default Chatbot

