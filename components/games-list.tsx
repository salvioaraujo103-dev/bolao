'use client'

import { CalendarDays, CheckCircle2, ChevronRight, Coins } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { TeamFlag } from '@/components/team-flag'
import { formatBRL, formatKickoff, useStore } from '@/lib/store'

export function GamesList({
  onOpenGame,
}: {
  onOpenGame: (gameId: string) => void
}) {
  const { games, getTeam, betsForGame, myBetsForGame } = useStore()

  const openGames = games.filter((g) => g.status === 'open')
  const closedGames = games.filter((g) => g.status === 'closed')

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Jogos em aposta</h2>
        {openGames.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            Nenhum jogo aberto para aposta no momento.
          </p>
        ) : (
          openGames.map((game) => {
            const home = getTeam(game.homeTeamId)
            const away = getTeam(game.awayTeamId)
            const myBets = myBetsForGame(game.id)
            const count = betsForGame(game.id).length
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenGame(game.id)}
                className="text-left"
              >
                <Card className="gap-0 p-4 transition-colors hover:border-primary/50 hover:bg-accent/40">
                  <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5" />
                      {formatKickoff(game.kickoff)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <Coins className="size-3.5 text-gold" />
                      {formatBRL(game.betValue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-1 items-center gap-2">
                      <TeamFlag team={home} />
                      <span className="truncate text-sm font-semibold">
                        {home?.name}
                      </span>
                    </div>
                    <span className="px-2 text-xs font-bold text-muted-foreground">
                      x
                    </span>
                    <div className="flex flex-1 items-center justify-end gap-2">
                      <span className="truncate text-sm font-semibold">
                        {away?.name}
                      </span>
                      <TeamFlag team={away} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    {myBets.length > 0 ? (
                      <Badge className="gap-1 bg-primary/10 text-primary">
                        <CheckCircle2 className="size-3.5" />
                        {myBets.length === 1
                          ? `Sua aposta: ${myBets[0].scoreHome} x ${myBets[0].scoreAway}`
                          : `Suas apostas: ${myBets.length}`}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">
                        Você ainda não apostou
                      </Badge>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      {count} {count === 1 ? 'aposta' : 'apostas'}
                      <ChevronRight className="size-4" />
                    </span>
                  </div>
                </Card>
              </button>
            )
          })
        )}
      </section>

      {closedGames.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Jogos encerrados</h2>
          {closedGames.map((game) => {
            const home = getTeam(game.homeTeamId)
            const away = getTeam(game.awayTeamId)
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenGame(game.id)}
                className="text-left"
              >
                <Card className="gap-0 p-4 opacity-90 transition-colors hover:bg-accent/40">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-1 items-center gap-2">
                      <TeamFlag team={home} />
                      <span className="truncate text-sm font-semibold">
                        {home?.name}
                      </span>
                    </div>
                    <span className="rounded-md bg-secondary px-3 py-1 text-sm font-bold tabular-nums">
                      {game.resultHome} x {game.resultAway}
                    </span>
                    <div className="flex flex-1 items-center justify-end gap-2">
                      <span className="truncate text-sm font-semibold">
                        {away?.name}
                      </span>
                      <TeamFlag team={away} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <Badge variant="secondary">Encerrado</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      Ver resultado
                      <ChevronRight className="size-4" />
                    </span>
                  </div>
                </Card>
              </button>
            )
          })}
        </section>
      )}
    </div>
  )
}
