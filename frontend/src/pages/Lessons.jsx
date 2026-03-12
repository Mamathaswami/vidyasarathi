import React, { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { lessonsAPI, subjectsAPI } from '../services/api'
import { FiSearch, FiFilter, FiBook, FiPlay, FiDownload, FiCheck, FiClock } from 'react-icons/fi'

function Lessons() {
  const { isTeacher } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [lessons, setLessons] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get('subject') || '')
  const [selectedGrade, setSelectedGrade] = useState('')

  useEffect(() => {
    fetchData()
  }, [selectedSubject, selectedGrade])

  async function fetchData() {
    try {
      const [lessonsRes, subjectsRes] = await Promise.all([
        lessonsAPI.getAll({
          subject_id: selectedSubject || undefined,
          grade_level: selectedGrade || undefined
        }),
        subjectsAPI.getAll()
      ])
      
      setLessons(lessonsRes.data)
      setSubjects(subjectsRes.data)
    } catch (error) {
      console.error('Failed to fetch lessons:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLessons = lessons.filter(lesson => 
    lesson.title.toLowerCase().includes(search.toLowerCase()) ||
    lesson.description?.toLowerCase().includes(search.toLowerCase())
  )

  const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Lessons</h1>
          <p className="text-gray-500">Browse and learn from our collection</p>
        </div>
        
{isTeacher && (
          <Link to="/lessons/create" className="btn-primary flex items-center gap-2">
            <FiBook /> Create Lesson
          </Link>
        )}
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search lessons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          {/* Subject Filter */}
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="input md:w-48"
          >
            <option value="">All Subjects</option>
            {subjects.map(subject => (
              <option key={subject.id} value={subject.id}>{subject.name}</option>
            ))}
          </select>
          
          {/* Grade Filter */}
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="input md:w-32"
          >
            <option value="">All Grades</option>
            {grades.map(grade => (
              <option key={grade} value={grade}>Grade {grade}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Lessons Grid */}
      {filteredLessons.length === 0 ? (
        <div className="empty-state">
          <FiBook className="empty-state-icon" />
          <h3 className="empty-state-title">No lessons found</h3>
          <p className="empty-state-description">
            Try adjusting your filters or search terms
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLessons.map(lesson => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </div>
  )
}

function LessonCard({ lesson }) {
  const getStatusIcon = () => {
    switch (lesson.progress_status) {
      case 'completed':
        return <FiCheck className="text-green-500" />
      case 'in_progress':
        return <FiClock className="text-yellow-500" />
      default:
        return <FiPlay className="text-gray-400" />
    }
  }

  return (
    <Link to={`/lessons/${lesson.id}`} className="card group hover:border-primary border-2 border-transparent">
      {/* Thumbnail */}
      <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden">
        {lesson.thumbnail ? (
          <img src={lesson.thumbnail} alt={lesson.title} className="w-full h-full object-cover" />
        ) : (
          <FiBook className="text-5xl text-primary/30" />
        )}
        
        {/* Status badge */}
        <div className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow">
          {getStatusIcon()}
        </div>
        
        {/* Downloaded indicator */}
        {lesson.is_downloaded && (
          <div className="absolute bottom-2 right-2 bg-green-500 text-white rounded-full p-1">
            <FiDownload className="text-xs" />
          </div>
        )}
        
        {/* Duration */}
        {lesson.video_duration && (
          <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {formatDuration(lesson.video_duration)}
          </div>
        )}
      </div>
      
      {/* Content */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-medium text-gray-900 group-hover:text-primary line-clamp-2">
            {lesson.title}
          </h3>
        </div>
        
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">
          {lesson.description || 'No description available'}
        </p>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">{lesson.subject_name}</span>
          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">
            Grade {lesson.grade_level}
          </span>
        </div>
        
        {/* Progress bar */}
        {lesson.progress_status && (
          <div className="mt-3">
            <div className="progress-bar">
              <div 
                className="progress-bar-fill" 
                style={{ 
                  width: lesson.progress_status === 'completed' ? '100%' : '50%' 
                }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1 capitalize">
              {lesson.progress_status.replace('_', ' ')}
            </p>
          </div>
        )}
      </div>
    </Link>
  )
}

function formatDuration(seconds) {
  if (!seconds) return ''
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default Lessons

