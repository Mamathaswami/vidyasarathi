import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { openDB } from 'idb'
import api from '../services/api'

const OfflineContext = createContext(null)

// Initialize IndexedDB
const DB_NAME = 'vidyasarathi-offline'
const DB_VERSION = 1

async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Store lessons for offline
      if (!db.objectStoreNames.contains('lessons')) {
        db.createObjectStore('lessons', { keyPath: 'id' })
      }
      
      // Store subjects
      if (!db.objectStoreNames.contains('subjects')) {
        db.createObjectStore('subjects', { keyPath: 'id' })
      }
      
      // Store progress
      if (!db.objectStoreNames.contains('progress')) {
        const store = db.createObjectStore('progress', { keyPath: 'lessonId' })
        store.createIndex('userId', 'userId')
      }
      
      // Store quiz attempts
      if (!db.objectStoreNames.contains('quizAttempts')) {
        db.createObjectStore('quizAttempts', { keyPath: 'id', autoIncrement: true })
      }
      
      // Sync queue
      if (!db.objectStoreNames.contains('syncQueue')) {
        db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true })
      }
      
      // User preferences
      if (!db.objectStoreNames.contains('preferences')) {
        db.createObjectStore('preferences', { keyPath: 'key' })
      }
    }
  })
}

export function OfflineProvider({ children }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [isSyncing, setIsSyncing] = useState(false)
  const [pendingChanges, setPendingChanges] = useState(0)
  const [db, setDb] = useState(null)

  // Initialize DB and set up listeners
  useEffect(() => {
    initDB().then(setDb)
    
    // Online/offline listeners
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Check pending changes
  useEffect(() => {
    if (db) {
      checkPendingChanges()
    }
  }, [db, isOnline])

  async function checkPendingChanges() {
    if (!db) return
    
    const tx = db.transaction('syncQueue', 'readonly')
    const store = tx.objectStore('syncQueue')
    const count = await store.count()
    setPendingChanges(count)
  }

  // Save data to offline storage
  async function saveOfflineData(storeName, data) {
    if (!db) return
    
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    
    if (Array.isArray(data)) {
      for (const item of data) {
        await store.put(item)
      }
    } else {
      await store.put(data)
    }
    
    await tx.done
  }

  // Get data from offline storage
  async function getOfflineData(storeName, key) {
    if (!db) return null
    
    const tx = db.transaction(storeName, 'readonly')
    const store = tx.objectStore(storeName)
    
    if (key) {
      return await store.get(key)
    }
    
    return await store.getAll()
  }

  // Add to sync queue
  async function addToSyncQueue(tableName, operation, recordId, data) {
    if (!db) return
    
    const tx = db.transaction('syncQueue', 'readwrite')
    const store = tx.objectStore('syncQueue')
    
    await store.add({
      tableName,
      operation,
      recordId,
      data,
      createdAt: new Date().toISOString(),
      status: 'pending'
    })
    
    await tx.done
    checkPendingChanges()
  }

  // Sync with server
  async function syncWithServer() {
    if (!isOnline || isSyncing || !db) return
    
    setIsSyncing(true)
    
    try {
      // Get pending changes
      const tx = db.transaction('syncQueue', 'readwrite')
      const store = tx.objectStore('syncQueue')
      const pending = await store.getAll()
      
      if (pending.length > 0) {
        // Push to server
        await api.post('/sync/push', { changes: pending })
        
        // Clear sync queue
        for (const item of pending) {
          await store.delete(item.id)
        }
      }
      
      // Pull latest data
      const progressData = await getOfflineData('progress')
      const lastSync = progressData?.[0]?.updatedAt
      
      const pullResponse = await api.get('/sync/pull', {
        params: { lastSync }
      })
      
      // Update local data
      await saveOfflineData('progress', pullResponse.data.progress)
      await saveOfflineData('quizAttempts', pullResponse.data.quizAttempts)
      
    } catch (error) {
      console.error('Sync failed:', error)
    } finally {
      setIsSyncing(false)
      checkPendingChanges()
    }
  }

  // Manual sync trigger
  const triggerSync = useCallback(() => {
    if (isOnline) {
      syncWithServer()
    }
  }, [isOnline])

  const value = {
    isOnline,
    isSyncing,
    pendingChanges,
    saveOfflineData,
    getOfflineData,
    addToSyncQueue,
    triggerSync,
    syncWithServer
  }

  return (
    <OfflineContext.Provider value={value}>
      {children}
    </OfflineContext.Provider>
  )
}

export function useOffline() {
  const context = useContext(OfflineContext)
  if (!context) {
    throw new Error('useOffline must be used within an OfflineProvider')
  }
  return context
}

