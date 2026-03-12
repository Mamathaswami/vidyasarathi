import React from 'react'
import { useOffline } from '../../context/OfflineContext'
import { FiWifi, FiWifiOff, FiRefreshCw } from 'react-icons/fi'

function OfflineIndicator() {
  const { isOnline, isSyncing, pendingChanges, triggerSync } = useOffline()

  if (isOnline) {
    return null
  }

  return (
    <div className="offline-banner bg-yellow-500 text-yellow-900">
      <div className="flex items-center justify-center gap-2">
        <FiWifiOff className="animate-pulse" />
        <span>You are offline. Some features may be limited.</span>
        
        {pendingChanges > 0 && (
          <span className="bg-yellow-600 text-white px-2 py-0.5 rounded text-xs">
            {pendingChanges} pending changes
          </span>
        )}
        
        {isSyncing ? (
          <span className="flex items-center gap-1">
            <FiRefreshCw className="animate-spin" />
            Syncing...
          </span>
        ) : (
          <button 
            onClick={triggerSync}
            className="underline hover:no-underline"
          >
            Sync now
          </button>
        )}
      </div>
    </div>
  )
}

export default OfflineIndicator

