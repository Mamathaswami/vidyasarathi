import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { quizzesAPI } from '../services/api'
import { FiClock, FiCheck, FiX, FiArrowLeft, FiArrowRight, FiAward } from 'react-icons/fi'

function Quiz() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState(null)
  const [timeLeft, setTimeLeft] = useState(null)

  useEffect(() => {
    fetchQuiz()
  }, [id])

  useEffect(() => {
    // Timer
    if (quiz?.time_limit && !submitted) {
      if (timeLeft === null) {
        setTimeLeft(quiz.time_limit * 60)
      }
      
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit()
            return 0
          }
          return prev - 1
        })
      }, 1000)
      
      return () => clearInterval(timer)
    }
  }, [quiz, submitted])

  async function fetchQuiz() {
    try {
      const response = await quizzesAPI.getById(id)
      setQuiz(response.data)
    } catch (error) {
      console.error('Failed to fetch quiz:', error)
    } finally {
      setLoading(false)
    }
  }

  function handleAnswer(questionId, answer) {
    setAnswers({ ...answers, [questionId]: answer })
  }

  async function handleSubmit() {
    try {
      const answersArray = Object.entries(answers).map(([questionId, answer]) => ({
        question_id: parseInt(questionId),
        answer
      }))
      
      const response = await quizzesAPI.submit(id, answersArray)
      setResult(response.data)
      setSubmitted(true)
    } catch (error) {
      console.error('Failed to submit quiz:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium text-gray-900">Quiz not found</h2>
        <Link to="/lessons" className="text-primary hover:underline mt-2 inline-block">
          Back to lessons
        </Link>
      </div>
    )
  }

  // Result Screen
  if (submitted && result) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-8">
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${
            result.passed ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {result.passed ? (
              <FiAward className="text-4xl text-green-600" />
            ) : (
              <FiX className="text-4xl text-red-600" />
            )}
          </div>
          
          <h1 className="font-heading text-2xl font-bold mb-2">
            {result.passed ? 'Congratulations! 🎉' : 'Keep Trying! 💪'}
          </h1>
          
          <p className="text-gray-600 mb-6">
            {result.passed 
              ? 'You passed the quiz!' 
              : `You need ${quiz.passing_score}% to pass. Try again!`
            }
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-primary">{result.score}%</p>
              <p className="text-sm text-gray-500">Your Score</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-gray-900">{result.total_questions}</p>
              <p className="text-sm text-gray-500">Total Questions</p>
            </div>
          </div>
          
          <div className="flex gap-4 justify-center">
            <Link to="/lessons" className="btn-outline">
              Back to Lessons
            </Link>
            {!result.passed && (
              <button onClick={() => window.location.reload()} className="btn-primary">
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const question = quiz.questions[currentQuestion]
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link to="/lessons" className="text-gray-600 hover:text-primary">
          <FiArrowLeft className="text-xl" />
        </Link>
        
        <h1 className="font-heading text-xl font-semibold">{quiz.title}</h1>
        
        {timeLeft !== null && (
          <div className={`flex items-center gap-2 ${timeLeft < 60 ? 'text-red-600' : 'text-gray-600'}`}>
            <FiClock />
            <span className="font-mono">{formatTime(timeLeft)}</span>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Question Card */}
      <div className="card">
        <h2 className="text-lg font-medium text-gray-900 mb-6">
          {question?.question_text}
        </h2>

        {/* Options */}
        <div className="space-y-3">
          {question?.options?.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(question.id, option.label)}
              className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                answers[question.id] === option.label
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                  answers[question.id] === option.label
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-gray-900">{option.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setCurrentQuestion(currentQuestion - 1)}
          disabled={currentQuestion === 0}
          className="btn-outline flex items-center gap-2"
        >
          <FiArrowLeft /> Previous
        </button>
        
        {currentQuestion === quiz.questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            className="btn-primary flex items-center gap-2"
          >
            Submit Quiz <FiCheck />
          </button>
        ) : (
          <button
            onClick={() => setCurrentQuestion(currentQuestion + 1)}
            className="btn-primary flex items-center gap-2"
          >
            Next <FiArrowRight />
          </button>
        )}
      </div>

      {/* Question indicators */}
      <div className="flex flex-wrap gap-2 mt-6 justify-center">
        {quiz.questions.map((q, index) => (
          <button
            key={q.id}
            onClick={() => setCurrentQuestion(index)}
            className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
              index === currentQuestion
                ? 'bg-primary text-white'
                : answers[q.id]
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'
            }`}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  )
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default Quiz

