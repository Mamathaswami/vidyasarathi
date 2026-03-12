import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useOffline } from '../../context/OfflineContext'
import { FiMenu, FiX, FiUser, FiLogOut, FiBook, FiMessageCircle, FiGlobe } from 'react-icons/fi'

function Header() {
  const { user, logout, isAdmin, isTeacher } = useAuth()
  const { isOnline, pendingChanges, triggerSync } = useOffline()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'kn', name: 'ಕನ್ನಡ' }
  ]

  return (
    <header className="fixed top-0 left-0 right-0 bg-primary text-white z-40 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-primary font-bold text-xl">VS</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="font-heading font-bold text-lg">VidyaSarathi</h1>
              <p className="text-xs text-primary-light">Learn Anywhere</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/lessons" className="hover:text-primary-light transition-colors flex items-center gap-2">
              <FiBook className="text-lg" />
              <span>Lessons</span>
            </Link>
            <Link to="/chatbot" className="hover:text-primary-light transition-colors flex items-center gap-2">
              <FiMessageCircle className="text-lg" />
              <span>AI Tutor</span>
            </Link>
            
            {/* Sync button if offline changes */}
            {!isOnline && pendingChanges > 0 && (
              <button 
                onClick={triggerSync}
                className="bg-secondary hover:bg-secondary-dark px-3 py-1 rounded text-sm flex items-center gap-1"
              >
                Sync ({pendingChanges})
              </button>
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <div className="hidden sm:flex items-center gap-1">
              <FiGlobe className="text-lg" />
              <select 
                className="bg-primary-light text-white text-sm rounded px-2 py-1 border-none focus:ring-2 focus:ring-white"
                defaultValue="en"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code} className="text-gray-900">
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* User menu */}
            <div className="relative">
              <button 
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center space-x-2 hover:text-primary-light"
              >
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <FiUser className="text-primary" />
                </div>
                <span className="hidden sm:block text-sm">{user?.username}</span>
              </button>

              {/* Dropdown menu */}
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 text-gray-900">
                  <div className="px-4 py-2 border-b">
                    <p className="font-medium">{user?.full_name || user?.username}</p>
                    <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                  </div>
                  
                  <Link 
                    to="/profile" 
                    className="block px-4 py-2 hover:bg-gray-100"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  
                  {(isAdmin || isTeacher) && (
                    <Link 
                      to="/admin" 
                      className="block px-4 py-2 hover:bg-gray-100"
                      onClick={() => setMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  
                  <button 
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button 
              className="md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX className="text-2xl" /> : <FiMenu className="text-2xl" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="md:hidden py-4 border-t border-primary-light">
            <Link 
              to="/lessons" 
              className="block py-2 hover:text-primary-light"
              onClick={() => setMenuOpen(false)}
            >
              Lessons
            </Link>
            <Link 
              to="/chatbot" 
              className="block py-2 hover:text-primary-light"
              onClick={() => setMenuOpen(false)}
            >
              AI Tutor
            </Link>
            
            {!isOnline && pendingChanges > 0 && (
              <button 
                onClick={() => { triggerSync(); setMenuOpen(false); }}
                className="block w-full text-left py-2 text-secondary-light"
              >
                Sync ({pendingChanges} changes)
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header

