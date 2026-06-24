'use client'

import { useState } from 'react'
import { Flag, Gamepad2, Plus, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TeamFlag } from '@/components/team-flag'
import {
  formatBRL,
  formatKickoff,
  useStore,
} from '@/lib/store'
import type { Game } from '@/lib/types'

export function AdminPanel() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
      <div>
        <h2 className="text-lg font-bold">Administração</h2>
        <p className="text-sm text-muted-foreground">
          Cadastre seleções, jogos e apostadores, e encerre os jogos.
        </p>
      </div>
      <Tabs defaultValue="games">
        <TabsList className="w-full">
          <TabsTrigger value="games" className="flex-1">
            <Gamepad2 className="size-4" /> Jogos
          </TabsTrigger>
          <TabsTrigger value="teams" className="flex-1">
            <Flag className="size-4" /> Seleções
          </TabsTrigger>
          <TabsTrigger value="bettors" className="flex-1">
            <UserPlus className="size-4" /> Apostadores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="games" className="mt-4">
          <GamesAdmin />
        </TabsContent>
        <TabsContent value="teams" className="mt-4">
          <TeamsAdmin />
        </TabsContent>
        <TabsContent value="bettors" className="mt-4">
          <BettorsAdmin />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function TeamsAdmin() {
  const { teams, addTeam } = useStore()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !code) {
      toast.error('Informe nome e sigla.')
      return
    }
    addTeam(name, code)
    toast.success(`Seleção "${name}" cadastrada.`)
    setName('')
    setCode('')
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nova seleção</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="team-name">Nome</Label>
              <Input
                id="team-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Brasil"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="team-code">Sigla (3 letras)</Label>
              <Input
                id="team-code"
                value={code}
                maxLength={3}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Ex: BRA"
              />
            </div>
            <Button type="submit">
              <Plus className="size-4" /> Cadastrar seleção
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Seleções cadastradas ({teams.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {teams.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
            >
              <TeamFlag team={t} />
              <span className="text-sm font-medium">{t.name}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function GamesAdmin() {
  const { teams, games, getTeam, addGame } = useStore()
  const [homeId, setHomeId] = useState('')
  const [awayId, setAwayId] = useState('')
  const [betValue, setBetValue] = useState('')
  const [kickoff, setKickoff] = useState('')

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!homeId || !awayId || !betValue || !kickoff) {
      toast.error('Preencha todos os campos do jogo.')
      return
    }
    if (homeId === awayId) {
      toast.error('Selecione seleções diferentes.')
      return
    }
    addGame(homeId, awayId, Number(betValue), kickoff)
    toast.success('Jogo cadastrado.')
    setHomeId('')
    setAwayId('')
    setBetValue('')
    setKickoff('')
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Novo jogo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Seleção mandante</Label>
              <Select value={homeId} onValueChange={setHomeId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Seleção visitante</Label>
              <Select value={awayId} onValueChange={setAwayId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="bet-value">Valor da aposta (R$)</Label>
              <Input
                id="bet-value"
                type="number"
                min="0"
                step="1"
                value={betValue}
                onChange={(e) => setBetValue(e.target.value)}
                placeholder="Ex: 20"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="kickoff">Data e hora</Label>
              <Input
                id="kickoff"
                type="datetime-local"
                value={kickoff}
                onChange={(e) => setKickoff(e.target.value)}
              />
            </div>
            <Button type="submit">
              <Plus className="size-4" /> Cadastrar jogo
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jogos ({games.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {games.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Nenhum jogo cadastrado.
            </p>
          ) : (
            games.map((game) => (
              <GameAdminRow
                key={game.id}
                game={game}
                homeName={getTeam(game.homeTeamId)?.name ?? '?'}
                awayName={getTeam(game.awayTeamId)?.name ?? '?'}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function GameAdminRow({
  game,
  homeName,
  awayName,
}: {
  game: Game
  homeName: string
  awayName: string
}) {
  const { closeGame } = useStore()
  const [open, setOpen] = useState(false)
  const [home, setHome] = useState('')
  const [away, setAway] = useState('')

  function handleClose() {
    if (home === '' || away === '') {
      toast.error('Informe o placar final.')
      return
    }
    closeGame(game.id, Number(home), Number(away))
    toast.success('Jogo encerrado. Resultado divulgado.')
    setOpen(false)
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {homeName} x {awayName}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatKickoff(game.kickoff)} · {formatBRL(game.betValue)}
        </p>
      </div>
      {game.status === 'closed' ? (
        <Badge variant="secondary" className="shrink-0 tabular-nums">
          {game.resultHome} x {game.resultAway}
        </Badge>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <Button size="sm" onClick={() => setOpen(true)}>
            Encerrar
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Encerrar jogo</DialogTitle>
              <DialogDescription>
                Informe o placar final de {homeName} x {awayName}. As apostas com
                o placar exato serão as vencedoras.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-end justify-center gap-3 py-2">
              <div className="flex flex-col items-center gap-2">
                <Label htmlFor="res-home" className="text-xs">
                  {homeName}
                </Label>
                <Input
                  id="res-home"
                  type="number"
                  min="0"
                  value={home}
                  onChange={(e) => setHome(e.target.value)}
                  className="w-16 text-center text-lg font-bold"
                />
              </div>
              <span className="pb-2 text-lg font-bold text-muted-foreground">
                x
              </span>
              <div className="flex flex-col items-center gap-2">
                <Label htmlFor="res-away" className="text-xs">
                  {awayName}
                </Label>
                <Input
                  id="res-away"
                  type="number"
                  min="0"
                  value={away}
                  onChange={(e) => setAway(e.target.value)}
                  className="w-16 text-center text-lg font-bold"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleClose}>Encerrar e divulgar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

function BettorsAdmin() {
  const { users, addUser } = useStore()
  const [fullName, setFullName] = useState('')
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')

  const bettors = users.filter((u) => !u.isAdmin)

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!fullName || !login || !password) {
      toast.error('Preencha todos os campos.')
      return
    }
    const ok = addUser(fullName, login, password)
    if (!ok) {
      toast.error('Este login já está em uso.')
      return
    }
    toast.success(`Apostador "${fullName}" cadastrado.`)
    setFullName('')
    setLogin('')
    setPassword('')
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Novo apostador</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-name">Nome completo</Label>
              <Input
                id="b-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nome completo"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-login">Login</Label>
              <Input
                id="b-login"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="login"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-password">Senha</Label>
              <Input
                id="b-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>
            <Button type="submit">
              <Plus className="size-4" /> Cadastrar apostador
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Apostadores ({bettors.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {bettors.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
            >
              <span className="text-sm font-medium">{u.fullName}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {u.login}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
