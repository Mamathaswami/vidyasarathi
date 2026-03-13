import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { lessonsAPI, subjectsAPI } from '../services/api'
import { FiArrowLeft, FiUpload, FiVideo, FiImage, FiSave, FiEye, FiEyeOff, FiCheckCircle, FiXCircle } from 'react-icons/fi'

function LessonEdit() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false)
  const [videoPreview, setVideoPreview] = useState('')
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [lesson, setLesson] = useState({
    title: '',
    title_translated: {},
    description: '',
    description_translated: {},
    content: '',
    content_translated: {},
    video_url: '',
    thumbnail: '',
    subject_id: '',
    grade_level: 1,
    order_index: 0,
    is_premium: false,
    is_published: false
  })

  const lessonId = searchParams.get('id')
  const isEdit = lessonId
  const action = searchParams.get('action')

  useEffect(() => {
    if (action === 'create' || isEdit) {
      fetchData()
    } else {
      navigate('/lessons')
    }
  }, [lessonId])

  async function fetchData() {
    try {
      setLoading(true)
      const subjectsRes = await subjectsAPI.getAll()
      setSubjects(subjectsRes.data)

      if (isEdit) {
        const lessonRes = await lessonsAPI.get(lessonId)
        setLesson(lessonRes.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleVideoDrop = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('video/')) {
      await uploadFile(file, 'video')
    }
  }

  const handleThumbnailDrop = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      await uploadFile(file, 'thumbnail')
    }
  }

  const handleVideoSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      uploadFile(file, 'video')
    }
  }

  const handleThumbnailSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      uploadFile(file, 'thumbnail')
    }
  }

  const uploadFile = async (file, type) => {
    if (type === 'video') setUploadingVideo(true)
    else setUploadingThumbnail(true)
    
    try {
      const response = await lessonsAPI.uploadFile(file)
      const { url } = response.data
      setLesson(prev => ({
        ...prev,
        [type === 'video' ? 'video_url' : 'thumbnail']: url
      }))
      // Preview
      const previewUrl = URL.createObjectURL(file)
      if (type === 'video') setVideoPreview(previewUrl)
      else setThumbnailPreview(previewUrl)
    } catch (error) {
      alert(`Failed to upload ${type}: ${error.response?.data?.detail || error.message}`)
    } finally {
      if (type === 'video') setUploadingVideo(false)
      else setUploadingThumbnail(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setLesson(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!lesson.title.trim() || !lesson.subject_id) return

    try {
      setSaving(true)
      if (isEdit) {
        await lessonsAPI.update(lessonId, lesson)
      } else {
        await lessonsAPI.create(lesson)
      }
      navigate('/lessons')
    } catch (error) {
      console.error('Error saving lesson:', error)
      alert('Failed to save lesson. Please check your input.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]"><div className="spinner" /></div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/lessons')} className="p-2 text-gray-500 hover:text-gray-900">
          <FiArrowLeft />
        </button>
        <h1 className="font-heading text-2xl font-bold text-gray-900">
          {isEdit ? 'Edit Lesson' : 'Create New Lesson'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6">
        {/* Basic Info */}
        <div>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <FiBook /> Basic Information
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Title *</label>
              <input
                type="text"
                name="title"
                value={lesson.title}
                onChange={handleChange}
                className="input"
                placeholder="Enter lesson title"
                required
              />
            </div>
            <div>
              <label className="form-label">Subject *</label>
              <select
                name="subject_id"
                value={lesson.subject_id}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Select subject</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="form-label">Grade Level</label>
              <select name="grade_level" value={lesson.grade_level} onChange={handleChange} className="input">
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(g => (
                  <option key={g} value={g}>Grade {g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Order Index</label>
              <input type="number" name="order_index" value={lesson.order_index} onChange={handleChange} className="input" min="0" />
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <FiEdit /> Description
          </h3>
          <textarea
            name="description"
            value={lesson.description}
            onChange={handleChange}
            className="textarea h-32"
            placeholder="Enter lesson description..."
          />
        </div>

        {/* Content */}
        <div>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <FiBook className="text-2xl" /> Lesson Content (Markdown supported)
          </h3>
          <textarea
            name="content"
            value={lesson.content}
            onChange={handleChange}
            className="textarea h-64"
            placeholder="Write your lesson content here. Use Markdown for formatting..."
          />
        </div>

        {/* Media */}
        <div>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <FiVideo /> Media &amp; Resources
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="form-label flex items-center gap-2">
                <FiVideo />
                Video URL (YouTube/Vimeo)
              </label>
              <input
                type="url"
                name="video_url"
                value={lesson.video_url}
                onChange={handleChange}
                className="input"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="form-label flex items-center gap-2">
                <FiImage />
                Thumbnail URL
              </label>
              <input
                type="url"
                name="thumbnail"
                value={lesson.thumbnail}
                onChange={handleChange}
                className="input"
                placeholder="https://example.com/thumbnail.jpg"
              />
            </div>
          </div>
        </div>

        {/* Publish Options */}
        <div className="flex flex-wrap gap-4 items-center p-4 bg-gray-50 rounded-lg">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_published"
              checked={lesson.is_published}
              onChange={handleChange}
            />
            <FiEye className={`text-lg ${lesson.is_published ? 'text-green-500' : 'text-gray-400'}`} />
            <span>Publish lesson (visible to students)</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_premium"
              checked={lesson.is_premium}
              onChange={handleChange}
            />
            <span>Premium lesson</span>
          </label>
        </div>

        {/* Save Button */}
        <div className="flex gap-4 pt-4 border-t">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="spinner-small" />
                Saving...
              </>
            ) : (
              <>
                <FiSave />
                {isEdit ? 'Update Lesson' : 'Create Lesson'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/lessons')}
            className="btn-secondary"
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default LessonEdit

