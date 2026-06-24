'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coins,
  Minus,
  Plus,
  Trophy,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TeamFlag } from '@/components/team-flag'
import { formatBRL, formatKickoff, useStore } from '@/lib/store'

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onChange(Math.max(0, value - 1))}
          aria-label={`Diminuir ${label}`}
        >
          <Minus className="size-4" />
        </Button>
        <span className="w-10 text-center text-2xl font-bold tabular-nums">
          {value}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onChange(value + 1)}
          aria-label={`Aumentar ${label}`}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  )
}

export function GameDetail({
  gameId,
  onBack,
}: {
  gameId: string
  onBack: () => void
}) {
  const {
    games,
    getTeam,
    getUser,
    betsForGame,
    myBetForGame,
    placeBet,
    setBetPayment,
    gameTotal,
    winnersForGame,
    prizePerWinner,
    currentUser,
  } = useStore()

  const game = games.find((g) => g.id === gameId)
  const myBet = myBetForGame(gameId)

  const [home, setHome] = useState(myBet?.scoreHome ?? 0)
  const [away, setAway] = useState(myBet?.scoreAway ?? 0)

  if (!game) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-4" /> Voltar
        </Button>
        <p className="mt-6 text-center text-muted-foreground">
          Jogo não encontrado.
        </p>
      </div>
    )
  }

  const homeTeam = getTeam(game.homeTeamId)
  const awayTeam = getTeam(game.awayTeamId)
  const bets = betsForGame(gameId)
  const isClosed = game.status === 'closed'
  const isAdmin = currentUser?.isAdmin ?? false
  const winners = winnersForGame(gameId)
  const winnerIds = new Set(winners.map((w) => w.userId))
  const pendingBets = bets.filter((b) => b.paymentStatus === 'pending')
  const paidBets = bets.filter((b) => b.paymentStatus === 'paid')

  function handleSubmit() {
    placeBet(gameId, home, away)
    toast.success(`Aposta registrada: ${home} x ${away}`)
  }

  function renderBet(b: (typeof bets)[number]) {
    const u = getUser(b.userId)
    const isWinner = winnerIds.has(b.userId)
    const isPaid = b.paymentStatus === 'paid'
    return (
      <div
        key={b.id}
        className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm">
          <span className="truncate">{u?.fullName}</span>
          {u?.id === currentUser?.id && (
            <Badge variant="outline" className="shrink-0 text-xs">
              você
            </Badge>
          )}
          {isClosed && isWinner && (
            <Trophy className="size-4 shrink-0 text-gold" />
          )}
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-md bg-secondary px-2.5 py-0.5 text-sm font-bold tabular-nums">
            {b.scoreHome} x {b.scoreAway}
          </span>
          {isAdmin ? (
            <Button
              type="button"
              size="sm"
              variant={isPaid ? 'outline' : 'default'}
              className="h-7 px-2 text-xs"
              onClick={() => {
                setBetPayment(b.id, isPaid ? 'pending' : 'paid')
                toast.success(
                  isPaid
                    ? `Aposta de ${u?.fullName} marcada como pendente.`
                    : `Pagamento de ${u?.fullName} confirmado.`,
                )
              }}
            >
              {isPaid ? 'Marcar pendente' : 'Confirmar pgto'}
            </Button>
          ) : (
            <Badge
              variant={isPaid ? 'default' : 'secondary'}
              className={`gap-1 text-xs ${isPaid ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}
            >
              {isPaid ? (
                <CheckCircle2 className="size-3.5" />
              ) : (
                <Clock className="size-3.5" />
              )}
              {isPaid ? 'Paga' : 'Pendente'}
            </Badge>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-6">
      <Button variant="ghost" className="self-start px-2" onClick={onBack}>
        <ArrowLeft className="size-4" /> Voltar
      </Button>

      {/* Cabeçalho do confronto */}
      <Card>
        <CardContent className="flex flex-col items-center gap-4 pt-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground w-full">
            <span>{formatKickoff(game.kickoff)}</span>
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Coins className="size-3.5 text-gold" />
              {formatBRL(game.betValue)} por aposta
            </span>
          </div>
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex flex-1 flex-col items-center gap-2">
              <TeamFlag team={homeTeam} className="size-12 text-sm" />
              <span className="text-center text-sm font-semibold">
                {homeTeam?.name}
              </span>
            </div>
            {isClosed ? (
              <span className="rounded-lg bg-secondary px-4 py-2 text-2xl font-bold tabular-nums">
                {game.resultHome} x {game.resultAway}
              </span>
            ) : (
              <span className="text-lg font-bold text-muted-foreground">x</span>
            )}
            <div className="flex flex-1 flex-col items-center gap-2">
              <TeamFlag team={awayTeam} className="size-12 text-sm" />
              <span className="text-center text-sm font-semibold">
                {awayTeam?.name}
              </span>
            </div>
          </div>
          {isClosed ? (
            <Badge variant="secondary">Jogo encerrado</Badge>
          ) : (
            <Badge className="bg-primary/10 text-primary">Apostas abertas</Badge>
          )}
        </CardContent>
      </Card>

      {/* Resumo do prêmio */}
      <Card className="border-gold/40 bg-gold/10">
        <CardContent className="flex items-center justify-around py-1 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Total arrecadado</p>
            <p className="text-xl font-bold text-gold-foreground">
              {formatBRL(gameTotal(gameId))}
            </p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <p className="text-xs text-muted-foreground">Apostas</p>
            <p className="text-xl font-bold">{bets.length}</p>
          </div>
        </CardContent>
      </Card>

      {/* Registrar aposta (somente jogos abertos) */}
      {!isClosed && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {myBet ? 'Alterar sua aposta' : 'Registrar sua aposta'}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex items-start justify-around">
              <Stepper
                label={homeTeam?.code ?? 'Casa'}
                value={home}
                onChange={setHome}
              />
              <span className="pt-8 text-lg font-bold text-muted-foreground">
                x
              </span>
              <Stepper
                label={awayTeam?.code ?? 'Fora'}
                value={away}
                onChange={setAway}
              />
            </div>
            <Button onClick={handleSubmit} className="w-full">
              {myBet ? 'Atualizar aposta' : 'Confirmar aposta'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Resultado: prêmio e vencedores */}
      {isClosed && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy className="size-4 text-gold" /> Resultado do bolão
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {winners.length === 0 ? (
              <p className="rounded-lg bg-muted px-4 py-4 text-center text-sm text-muted-foreground">
                Ninguém acertou o placar exato. Não houve vencedores.
              </p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  {winners.length}{' '}
                  {winners.length === 1
                    ? 'vencedor acertou o placar e leva'
                    : 'vencedores acertaram o placar e dividem'}{' '}
                  <span className="font-semibold text-foreground">
                    {formatBRL(gameTotal(gameId))}
                  </span>
                  .
                </p>
                <div className="flex flex-col gap-2">
                  {winners.map((w) => {
                    const u = getUser(w.userId)
                    return (
                      <div
                        key={w.id}
                        className="flex items-center justify-between rounded-lg border border-gold/40 bg-gold/10 px-3 py-2"
                      >
                        <span className="text-sm font-medium">
                          {u?.fullName}
                          {u?.id === currentUser?.id && ' (você)'}
                        </span>
                        <span className="text-sm font-bold text-gold-foreground">
                          {formatBRL(prizePerWinner(gameId))}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {bets.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-center text-sm text-muted-foreground">
            Seja o primeiro a apostar neste jogo.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Apostas registradas pendentes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="size-4 text-muted-foreground" /> Apostas
                pendentes ({pendingBets.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {pendingBets.length === 0 ? (
                <p className="py-2 text-center text-sm text-muted-foreground">
                  Nenhuma aposta aguardando pagamento.
                </p>
              ) : (
                pendingBets.map(renderBet)
              )}
            </CardContent>
          </Card>

          {/* Apostas registradas pagas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="size-4 text-primary" /> Apostas pagas (
                {paidBets.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {paidBets.length === 0 ? (
                <p className="py-2 text-center text-sm text-muted-foreground">
                  Nenhum pagamento confirmado ainda.
                </p>
              ) : (
                paidBets.map(renderBet)
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
