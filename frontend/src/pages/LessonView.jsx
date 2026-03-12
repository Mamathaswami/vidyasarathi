import React, { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { lessonsAPI, progressAPI, aiAPI } from '../services/api'
import { useOffline } from '../context/OfflineContext'
import { FiPlay, FiPause, FiVolume2, FiVolumeX, FiDownload, FiCheck, FiArrowLeft, FiArrowRight, FiBook, FiHelpCircle } from 'react-icons/fi'

function LessonView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isOnline, saveOfflineData } = useOffline()
  const [lesson, setLesson] = useState(null)
  const [content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [translatedContent, setTranslatedContent] = useState(null)
  const [currentLang, setCurrentLang] = useState('en')
  const [showQuiz, setShowQuiz] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    fetchLesson()
  }, [id])

  async function fetchLesson() {
    try {
      const [lessonRes, contentRes] = await Promise.all([
        lessonsAPI.getById(id),
        lessonsAPI.getContent(id)
      ])
      
      setLesson(lessonRes.data)
      setContent(contentRes.data)
      
      // Save to offline storage
      if (isOnline) {
        await saveOfflineData('lessons', lessonRes.data)
      }
    } catch (error) {
      console.error('Failed to fetch lesson:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleMarkComplete() {
    try {
      await progressAPI.markComplete(id)
      // Update local state
      setLesson({ ...lesson, progress_status: 'completed' })
    } catch (error) {
      console.error('Failed to mark complete:', error)
    }
  }

  async function handleTranslate() {
    if (!lesson?.content) return
    
    try {
      const targetLang = currentLang === 'en' ? 'hi' : 'en'
      const res = await aiAPI.translate({
        text: lesson.content,
        source_lang: 'en',
        target_lang: targetLang
      })
      
      setTranslatedContent(res.data.translated_text)
      setCurrentLang(targetLang)
    } catch (error) {
      console.error('Translation failed:', error)
    }
  }

  function handleTTS() {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech not supported in this browser')
      return
    }
    
    // Stop any current speech
    window.speechSynthesis.cancel()
    
    const text = translatedContent || lesson?.content || ''
    const utterance = new SpeechSynthesisUtterance(text)
    
    // Set language based on current translation
    utterance.lang = currentLang === 'hi' ? 'hi-IN' : 'en-US'
    utterance.rate = 0.9
    
    window.speechSynthesis.speak(utterance)
  }

  async function handleDownload() {
    try {
      await lessonsAPI.download(id, 'video')
      alert('Lesson downloaded for offline use!')
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  function togglePlay() {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setPlaying(!playing)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium text-gray-900">Lesson not found</h2>
        <Link to="/lessons" className="text-primary hover:underline mt-2 inline-block">
          Back to lessons
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link to="/lessons" className="inline-flex items-center text-gray-600 hover:text-primary">
        <FiArrowLeft className="mr-2" /> Back to lessons
      </Link>

      {/* Video Player */}
      {content?.video_url && (
        <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
          <video
            ref={videoRef}
            src={content.video_url}
            className="w-full h-full"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          
          {/* Video controls overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex items-center gap-4">
              <button onClick={togglePlay} className="text-white hover:text-primary-light">
                {playing ? <FiPause className="text-xl" /> : <FiPlay className="text-xl" />}
              </button>
              
              <button onClick={() => setMuted(!muted)} className="text-white hover:text-primary-light">
                {muted ? <FiVolumeX className="text-xl" /> : <FiVolume2 className="text-xl" />}
              </button>
              
              <span className="text-white text-sm">
                {content.video_duration ? formatDuration(content.video_duration) : '0:00'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Info */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="font-heading text-2xl font-bold text-gray-900">{lesson.title}</h1>
            <p className="text-gray-500 mt-1">{lesson.subject_name} • Grade {lesson.grade_level}</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {/* Translate Button */}
            <button onClick={handleTranslate} className="btn-outline flex items-center gap-2">
              🌐 Translate
            </button>
            
            {/* TTS Button */}
            <button onClick={handleTTS} className="btn-outline flex items-center gap-2">
              🔊 Listen
            </button>
            
            {/* Download Button */}
            <button onClick={handleDownload} className="btn-outline flex items-center gap-2">
              <FiDownload /> Download
            </button>
            
            {/* Mark Complete */}
            {lesson.progress_status !== 'completed' && (
              <button onClick={handleMarkComplete} className="btn-primary flex items-center gap-2">
                <FiCheck /> Mark Complete
              </button>
            )}
          </div>
        </div>

        {/* Description */}
        {lesson.description && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-700">{lesson.description}</p>
          </div>
        )}

        {/* Content */}
        <div className="mt-6">
          <h2 className="font-heading text-lg font-semibold mb-3 flex items-center gap-2">
            <FiBook /> Lesson Content
          </h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 whitespace-pre-wrap">
              {translatedContent || lesson.content || 'No content available'}
            </p>
          </div>
        </div>

        {/* Quiz Button */}
        {lesson.quizzes?.length > 0 && (
          <div className="mt-6 p-4 bg-primary/5 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Quiz Available</h3>
                <p className="text-sm text-gray-500">Test your knowledge</p>
              </div>
              <Link to={`/quiz/${lesson.quizzes[0].id}`} className="btn-primary flex items-center gap-2">
                <FiHelpCircle /> Take Quiz
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function formatDuration(seconds) {
  if (!seconds) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default LessonView

