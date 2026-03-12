import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import BottomNav from './BottomNav'
import { useAuth } from '../../context/AuthContext'

function Layout() {
  const { user } = useAuth()
  const isMobile = window.innerWidth < 768

  return (
    <div className="min-h-screen bg-background">
      {/* Header - always visible */}
      <Header />
      
      {/* Main content */}
      <main className="pb-20 md:pb-4 pt-16 md:pt-20">
        <div className="container mx-auto px-4">
          <Outlet />
        </div>
      </main>
      
      {/* Bottom navigation - mobile only */}
      {isMobile && <BottomNav />}
    </div>
  )
}

export default Layout

