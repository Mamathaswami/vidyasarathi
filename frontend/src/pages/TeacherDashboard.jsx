import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usersAPI, lessonsAPI, subjectsAPI } from '../services/api'
import { FiUsers, FiBook, FiEdit, FiPlus, FiBarChart, FiTrendingUp } from 'react-icons/fi'

function TeacherDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [subjects, setSubjects] = useState([])
  const [recentLessons, setRecentLessons] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    try {
      // Get user stats
      const statsRes = await usersAPI.getStats(user.id)
      setStats(statsRes.data)

      // Get subjects
      const subjectsRes = await subjectsAPI.getAll()
      setSubjects(subjectsRes.data)

      // Get recent lessons created by this teacher
      const lessonsRes = await lessonsAPI.getAll({ limit: 5 })
      setRecentLessons(lessonsRes.data.filter(l => l.created_by === user.id))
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
      <div className="bg-gradient-to-r from-secondary to-secondary-light rounded-2xl p-6 text-white">
        <h1 className="font-heading text-2xl font-bold mb-2">
          Welcome, {user?.full_name || user?.username}! 🎓
        </h1>
        <p className="text-secondary-light">
          Manage your content and track student progress
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={FiBook}
          label="Lessons Created"
          value={stats?.total_lessons_started || 0}
          color="bg-blue-500"
        />
        <StatCard
          icon={FiUsers}
          label="Students"
          value={stats?.completed_lessons || 0}
          color="bg-green-500"
        />
        <StatCard
          icon={FiTrendingUp}
          label="Quizzes"
          value={stats?.total_quizzes_taken || 0}
          color="bg-purple-500"
        />
        <StatCard
          icon={FiBarChart}
          label="Subjects"
          value={subjects.length}
          color="bg-orange-500"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link
          to="/lessons/create"
          className="card flex items-center gap-4 hover:border-primary border-2 border-transparent transition-all"
        >
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <FiPlus className="text-xl text-primary" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Create New Lesson</h3>
            <p className="text-sm text-gray-500">Add a new lesson to your subject</p>
          </div>
        </Link>

        <Link
          to="/lessons"
          className="card flex items-center gap-4 hover:border-primary border-2 border-transparent transition-all"
        >
          <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
            <FiEdit className="text-xl text-secondary" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Manage Content</h3>
            <p className="text-sm text-gray-500">Edit or delete existing lessons</p>
          </div>
        </Link>
      </div>

      {/* Subjects Overview */}
      <div className="card">
        <h2 className="font-heading text-xl font-semibold mb-4">Your Subjects</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {subjects.slice(0, 3).map(subject => (
            <div key={subject.id} className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900">{subject.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{subject.description}</p>
              <Link
                to={`/lessons?subject=${subject.id}`}
                className="text-primary text-sm hover:underline mt-2 inline-block"
              >
                View lessons →
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Lessons */}
      {recentLessons.length > 0 && (
        <div className="card">
          <h2 className="font-heading text-xl font-semibold mb-4">Recent Lessons</h2>
          <div className="space-y-3">
            {recentLessons.map(lesson => (
              <Link
                key={lesson.id}
                to={`/lessons/${lesson.id}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <div>
                  <h3 className="font-medium text-gray-900">{lesson.title}</h3>
                  <p className="text-sm text-gray-500">{lesson.subject_name}</p>
                </div>
                <span className={`badge ${lesson.is_published ? 'badge-success' : 'badge-warning'}`}>
                  {lesson.is_published ? 'Published' : 'Draft'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card flex items-center gap-3">
      <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center flex-shrink-0`}>
        <Icon className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default TeacherDashboard

