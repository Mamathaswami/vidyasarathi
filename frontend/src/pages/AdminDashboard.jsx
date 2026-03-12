import React, { useState, useEffect } from 'react'
import { usersAPI, subjectsAPI, progressAPI } from '../services/api'
import { FiUsers, FiBook, FiEdit, FiTrash2, FiBarChart, FiShield, FiActivity } from 'react-icons/fi'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    try {
      // Get all subjects
      const subjectsRes = await subjectsAPI.getAll()
      setSubjects(subjectsRes.data)

      // Get leaderboard
      const leaderboardRes = await progressAPI.getLeaderboard(10)
      setLeaderboard(leaderboardRes.data)

      // Get all users
      const usersRes = await usersAPI.getAll({ limit: 50 })
      setUsers(usersRes.data)

      // Calculate stats
      setStats({
        totalUsers: usersRes.data.length,
        totalStudents: usersRes.data.filter(u => u.role === 'student').length,
        totalTeachers: usersRes.data.filter(u => u.role === 'teacher').length,
        totalSubjects: subjectsRes.data.length,
        totalLessons: 0 // Would come from lessons API
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function toggleUserStatus(userId, currentStatus) {
    try {
      if (currentStatus) {
        // Deactivate user
        await usersAPI.delete(userId)
      } else {
        // Activate user
        await usersAPI.activate(userId)
      }
      // Refresh data
      fetchDashboardData()
    } catch (error) {
      console.error('Failed to update user:', error)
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
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-6 text-white">
        <h1 className="font-heading text-2xl font-bold mb-2">
          Admin Dashboard 🛡️
        </h1>
        <p className="text-gray-300">
          Manage users, content, and view platform analytics
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={FiUsers}
          label="Total Users"
          value={stats?.totalUsers || 0}
          color="bg-blue-500"
        />
        <StatCard
          icon={FiShield}
          label="Teachers"
          value={stats?.totalTeachers || 0}
          color="bg-green-500"
        />
        <StatCard
          icon={FiBook}
          label="Subjects"
          value={stats?.totalSubjects || 0}
          color="bg-purple-500"
        />
        <StatCard
          icon={FiActivity}
          label="Active Users"
          value={users.filter(u => u.is_active).length}
          color="bg-orange-500"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <TabButton
          active={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </TabButton>
        <TabButton
          active={activeTab === 'users'}
          onClick={() => setActiveTab('users')}
        >
          Users
        </TabButton>
        <TabButton
          active={activeTab === 'leaderboard'}
          onClick={() => setActiveTab('leaderboard')}
        >
          Leaderboard
        </TabButton>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent Users */}
          <div className="card">
            <h3 className="font-heading text-lg font-semibold mb-4">Recent Users</h3>
            <div className="space-y-3">
              {users.slice(0, 5).map(user => (
                <div key={user.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{user.username}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                  <span className={`badge ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : user.role === 'teacher' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Subjects */}
          <div className="card">
            <h3 className="font-heading text-lg font-semibold mb-4">Subjects</h3>
            <div className="space-y-3">
              {subjects.map(subject => (
                <div key={subject.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{subject.name}</p>
                    <p className="text-sm text-gray-500">{subject.name_hi}</p>
                  </div>
                  <span className="text-primary">{subject.icon || '📚'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card">
          <h3 className="font-heading text-lg font-semibold mb-4">All Users</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Username</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">Role</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{user.username}</td>
                    <td className="py-3 px-4">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`badge ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : user.role === 'teacher' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${user.is_active ? 'badge-success' : 'badge-error'}`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleUserStatus(user.id, user.is_active)}
                        className={`p-2 rounded ${user.is_active ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                      >
                        {user.is_active ? <FiTrash2 /> : <FiShield />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className="card">
          <h3 className="font-heading text-lg font-semibold mb-4">Top Learners 🏆</h3>
          <div className="space-y-3">
            {leaderboard.map((entry, index) => (
              <div key={entry.user_id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  index === 0 ? 'bg-yellow-500 text-white' :
                  index === 1 ? 'bg-gray-400 text-white' :
                  index === 2 ? 'bg-orange-400 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {entry.rank}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{entry.full_name || entry.username}</p>
                  <p className="text-sm text-gray-500">@{entry.username}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">{entry.completed_lessons}</p>
                  <p className="text-xs text-gray-500">lessons</p>
                </div>
              </div>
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

function TabButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 font-medium transition-colors ${
        active
          ? 'text-primary border-b-2 border-primary'
          : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      {children}
    </button>
  )
}

export default AdminDashboard

