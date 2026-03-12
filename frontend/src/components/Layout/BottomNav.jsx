import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiHome, FiBook, FiMessageCircle, FiUser } from 'react-icons/fi'

function BottomNav() {
  const location = useLocation()
  
  const navItems = [
    { path: '/', icon: FiHome, label: 'Home' },
    { path: '/lessons', icon: FiBook, label: 'Lessons' },
    { path: '/chatbot', icon: FiMessageCircle, label: 'Tutor' },
    { path: '/profile', icon: FiUser, label: 'Profile' }
  ]
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          const Icon = item.icon
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                isActive ? 'text-primary' : 'text-gray-500'
              }`}
            >
              <Icon className="text-xl" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNav

