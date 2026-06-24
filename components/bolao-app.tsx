'use client'

import { useState } from 'react'
import { AdminPanel } from '@/components/admin-panel'
import { AppHeader } from '@/components/app-header'
import { AuthScreen } from '@/components/auth-screen'
import { GameDetail } from '@/components/game-detail'
import { GamesList } from '@/components/games-list'
import { useStore } from '@/lib/store'

export function BolaoApp() {
  const { currentUser } = useStore()
  const [isAdminView, setIsAdminView] = useState(false)
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null)

  if (!currentUser) {
    return <AuthScreen />
  }

  return (
    <div className="min-h-screen pb-10">
      <AppHeader
        showAdminToggle={currentUser.isAdmin}
        isAdminView={isAdminView}
        onToggleAdmin={() => {
          setIsAdminView((v) => !v)
          setSelectedGameId(null)
        }}
      />

      {currentUser.isAdmin && isAdminView ? (
        <AdminPanel />
      ) : selectedGameId ? (
        <GameDetail
          gameId={selectedGameId}
          onBack={() => setSelectedGameId(null)}
        />
      ) : (
        <GamesList onOpenGame={(id) => setSelectedGameId(id)} />
      )}
    </div>
  )
}
