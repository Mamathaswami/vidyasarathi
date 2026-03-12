import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { progressAPI, aiAPI, lessonsAPI } from '../services/api'
import { FiBook, FiAward, FiClock, FiTrendingUp, FiArrowRight, FiPlay, FiDownload } from 'react-icons/fi'

function StudentDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [recentLessons, setRecentLessons] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    try {
      // Fetch stats and recommendations in parallel
      const [statsRes, nextLessonRes] = await Promise.all([
        progressAPI.getStats(),
        aiAPI.getNextLesson()
      ])

      setStats(statsRes.data)
      
      if (nextLessonRes.data.lesson) {
        setRecentLessons([nextLessonRes.data.lesson])
      }

      // Get recommendations
      try {
        const recRes = await aiAPI.getRecommendations(3)
        setRecommendations(recRes.data.lessons || [])
      } catch (e) {
        console.log('No recommendations')
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary to-primary-light rounded-2xl p-6 text-white">
        <h1 className="font-heading text-2xl font-bold mb-2">
          Welcome back, {user?.full_name || user?.username}! 👋
        </h1>
        <p className="text-primary-light">
          Continue your learning journey. You're doing great!
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={FiBook}
          label="Lessons Completed"
          value={stats?.completed_lessons || 0}
          total={`/ ${stats?.total_lessons || 0}`}
          color="bg-blue-500"
        />
        <StatCard
          icon={FiAward}
          label="Quizzes Passed"
          value={stats?.passed_quizzes || 0}
          total={`/ ${stats?.total_quizzes || 0}`}
          color="bg-green-500"
        />
        <StatCard
          icon={FiTrendingUp}
          label="Average Score"
          value={`${Math.round(stats?.average_score || 0)}%`}
          color="bg-purple-500"
        />
        <StatCard
          icon={FiClock}
          label="Time Spent"
          value={formatTime(stats?.total_watch_time || 0)}
          color="bg-orange-500"
        />
      </div>

      {/* Continue Learning */}
      {recentLessons.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-semibold">Continue Learning</h2>
            <Link to="/lessons" className="text-primary flex items-center gap-1 hover:underline">
              View all <FiArrowRight />
            </Link>
          </div>
          
          <div className="space-y-3">
            {recentLessons.map(lesson => (
              <Link
                key={lesson.id}
                to={`/lessons/${lesson.id}`}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiPlay className="text-primary text-xl" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{lesson.title}</h3>
                  <p className="text-sm text-gray-500">{lesson.subject_name}</p>
                </div>
                <FiArrowRight className="text-gray-400" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Lessons */}
      {recommendations.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-semibold">Recommended for You</h2>
            <Link to="/lessons" className="text-primary flex items-center gap-1 hover:underline">
              Browse all <FiArrowRight />
            </Link>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            {recommendations.map(lesson => (
              <Link
                key={lesson.id}
                to={`/lessons/${lesson.id}`}
                className="group"
              >
                <div className="bg-gray-50 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-32 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <FiBook className="text-4xl text-primary/40" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 truncate group-hover:text-primary">
                      {lesson.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{lesson.subject_name}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-400">
                        Grade {lesson.grade_level}
                      </span>
                      {lesson.is_downloaded && (
                        <FiDownload className="text-green-500" />
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link
          to="/chatbot"
          className="card flex items-center gap-4 hover:border-primary border-2 border-transparent transition-all"
        >
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">🤖</span>
          </div>
          <div>
            <h3 className="font-medium text-gray-900">AI Tutor</h3>
            <p className="text-sm text-gray-500">Ask questions, get help</p>
          </div>
        </Link>
        
        <Link
          to="/lessons"
          className="card flex items-center gap-4 hover:border-primary border-2 border-transparent transition-all"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <FiBook className="text-xl text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Browse Lessons</h3>
            <p className="text-sm text-gray-500">Explore all subjects</p>
          </div>
        </Link>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, total, color }) {
  return (
    <div className="card flex items-center gap-3">
      <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center flex-shrink-0`}>
        <Icon className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
        {total && <p className="text-xs text-gray-400">{total}</p>}
      </div>
    </div>
  )
}

function formatTime(seconds) {
  if (!seconds) return '0m'
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  const hours = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${mins}m`
}

export default StudentDashboard

