'use client'

import { LogOut, Shield, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useStore } from '@/lib/store'

export function AppHeader({
  showAdminToggle,
  isAdminView,
  onToggleAdmin,
}: {
  showAdminToggle?: boolean
  isAdminView?: boolean
  onToggleAdmin?: () => void
}) {
  const { currentUser, logout } = useStore()

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Trophy className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">
              Bolão da Copa
            </p>
            {currentUser && (
              <p className="truncate text-xs text-muted-foreground leading-tight">
                {currentUser.fullName}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {showAdminToggle && (
            <Button
              variant={isAdminView ? 'default' : 'outline'}
              size="sm"
              onClick={onToggleAdmin}
            >
              <Shield className="size-4" />
              {isAdminView ? 'Apostas' : 'Admin'}
            </Button>
          )}
          {currentUser && (
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              aria-label="Sair"
            >
              <LogOut className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
