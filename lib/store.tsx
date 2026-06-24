'use client'

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Bet, Game, PaymentStatus, Team, User } from './types'

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

// ---- Dados mock iniciais (em memória) ----

const initialTeams: Team[] = [
  { id: 't1', name: 'Brasil', code: 'BRA' },
  { id: 't2', name: 'Argentina', code: 'ARG' },
  { id: 't3', name: 'França', code: 'FRA' },
  { id: 't4', name: 'Espanha', code: 'ESP' },
  { id: 't5', name: 'Inglaterra', code: 'ENG' },
  { id: 't6', name: 'Portugal', code: 'POR' },
]

const initialUsers: User[] = [
  {
    id: 'admin',
    fullName: 'Administrador',
    login: 'admin',
    password: 'admin123',
    isAdmin: true,
  },
  {
    id: 'u1',
    fullName: 'João da Silva',
    login: 'joao',
    password: '123456',
    isAdmin: false,
  },
  {
    id: 'u2',
    fullName: 'Maria Souza',
    login: 'maria',
    password: '123456',
    isAdmin: false,
  },
]

const initialGames: Game[] = [
  {
    id: 'g1',
    homeTeamId: 't1',
    awayTeamId: 't2',
    betValue: 20,
    kickoff: '2026-06-28T16:00:00',
    status: 'open',
    resultHome: null,
    resultAway: null,
  },
  {
    id: 'g2',
    homeTeamId: 't3',
    awayTeamId: 't4',
    betValue: 10,
    kickoff: '2026-06-29T13:00:00',
    status: 'open',
    resultHome: null,
    resultAway: null,
  },
]

const initialBets: Bet[] = [
  {
    id: 'b1',
    gameId: 'g1',
    userId: 'u1',
    scoreHome: 2,
    scoreAway: 1,
    paymentStatus: 'paid',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'b2',
    gameId: 'g1',
    userId: 'u2',
    scoreHome: 1,
    scoreAway: 1,
    paymentStatus: 'pending',
    createdAt: new Date().toISOString(),
  },
]

// ---- Tipos de retorno ----

export type LoginResult =
  | { status: 'ok'; user: User }
  | { status: 'wrong-password' }
  | { status: 'not-found' }

type StoreContextValue = {
  // dados
  teams: Team[]
  users: User[]
  games: Game[]
  bets: Bet[]
  currentUser: User | null

  // helpers
  getTeam: (id: string) => Team | undefined
  getUser: (id: string) => User | undefined
  betsForGame: (gameId: string) => Bet[]
  myBetsForGame: (gameId: string) => Bet[]
  gameTotal: (gameId: string) => number
  winnersForGame: (gameId: string) => Bet[]
  prizePerWinner: (gameId: string) => number

  // auth
  login: (login: string, password: string) => LoginResult
  register: (fullName: string, login: string, password: string) => LoginResult
  logout: () => void

  // admin
  addTeam: (name: string, code: string) => void
  addGame: (
    homeTeamId: string,
    awayTeamId: string,
    betValue: number,
    kickoff: string,
  ) => void
  addUser: (fullName: string, login: string, password: string) => boolean
  closeGame: (gameId: string, resultHome: number, resultAway: number) => void

  setBetPayment: (betId: string, status: PaymentStatus) => void

  // apostador
  placeBet: (gameId: string, scoreHome: number, scoreAway: number) => void
  updateBet: (betId: string, scoreHome: number, scoreAway: number) => void
  removeBet: (betId: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [teams, setTeams] = useState<Team[]>(initialTeams)
  const [users, setUsers] = useState<User[]>(initialUsers)
  const [games, setGames] = useState<Game[]>(initialGames)
  const [bets, setBets] = useState<Bet[]>(initialBets)
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const value = useMemo<StoreContextValue>(() => {
    const getTeam = (id: string) => teams.find((t) => t.id === id)
    const getUser = (id: string) => users.find((u) => u.id === id)
    const betsForGame = (gameId: string) =>
      bets.filter((b) => b.gameId === gameId)

    const myBetsForGame = (gameId: string) =>
      currentUser
        ? bets.filter((b) => b.gameId === gameId && b.userId === currentUser.id)
        : []

    const gameTotal = (gameId: string) => {
      const game = games.find((g) => g.id === gameId)
      if (!game) return 0
      return betsForGame(gameId).length * game.betValue
    }

    const winnersForGame = (gameId: string) => {
      const game = games.find((g) => g.id === gameId)
      if (!game || game.resultHome === null || game.resultAway === null)
        return []
      return betsForGame(gameId).filter(
        (b) =>
          b.scoreHome === game.resultHome && b.scoreAway === game.resultAway,
      )
    }

    const prizePerWinner = (gameId: string) => {
      const winners = winnersForGame(gameId)
      if (winners.length === 0) return 0
      return gameTotal(gameId) / winners.length
    }

    const login = (loginValue: string, password: string): LoginResult => {
      const user = users.find(
        (u) => u.login.toLowerCase() === loginValue.trim().toLowerCase(),
      )
      if (!user) return { status: 'not-found' }
      if (user.password !== password) return { status: 'wrong-password' }
      setCurrentUser(user)
      return { status: 'ok', user }
    }

    const register = (
      fullName: string,
      loginValue: string,
      password: string,
    ): LoginResult => {
      const exists = users.find(
        (u) => u.login.toLowerCase() === loginValue.trim().toLowerCase(),
      )
      if (exists) return { status: 'wrong-password' } // login já em uso
      const newUser: User = {
        id: uid(),
        fullName: fullName.trim(),
        login: loginValue.trim(),
        password,
        isAdmin: false,
      }
      setUsers((prev) => [...prev, newUser])
      setCurrentUser(newUser)
      return { status: 'ok', user: newUser }
    }

    const logout = () => setCurrentUser(null)

    const addTeam = (name: string, code: string) => {
      setTeams((prev) => [
        ...prev,
        { id: uid(), name: name.trim(), code: code.trim().toUpperCase() },
      ])
    }

    const addGame = (
      homeTeamId: string,
      awayTeamId: string,
      betValue: number,
      kickoff: string,
    ) => {
      setGames((prev) => [
        ...prev,
        {
          id: uid(),
          homeTeamId,
          awayTeamId,
          betValue,
          kickoff,
          status: 'open',
          resultHome: null,
          resultAway: null,
        },
      ])
    }

    const addUser = (fullName: string, loginValue: string, password: string) => {
      const exists = users.find(
        (u) => u.login.toLowerCase() === loginValue.trim().toLowerCase(),
      )
      if (exists) return false
      setUsers((prev) => [
        ...prev,
        {
          id: uid(),
          fullName: fullName.trim(),
          login: loginValue.trim(),
          password,
          isAdmin: false,
        },
      ])
      return true
    }

    const closeGame = (
      gameId: string,
      resultHome: number,
      resultAway: number,
    ) => {
      setGames((prev) =>
        prev.map((g) =>
          g.id === gameId
            ? { ...g, status: 'closed', resultHome, resultAway }
            : g,
        ),
      )
    }

    const placeBet = (
      gameId: string,
      scoreHome: number,
      scoreAway: number,
    ) => {
      if (!currentUser) return
      // Cada chamada cria uma nova aposta: o apostador pode ter vários palpites
      // para o mesmo jogo.
      setBets((prev) => [
        ...prev,
        {
          id: uid(),
          gameId,
          userId: currentUser.id,
          scoreHome,
          scoreAway,
          paymentStatus: 'pending',
          createdAt: new Date().toISOString(),
        },
      ])
    }

    const updateBet = (
      betId: string,
      scoreHome: number,
      scoreAway: number,
    ) => {
      // Alterar o palpite volta a aposta para pendente de pagamento.
      setBets((prev) =>
        prev.map((b) =>
          b.id === betId
            ? { ...b, scoreHome, scoreAway, paymentStatus: 'pending' }
            : b,
        ),
      )
    }

    const removeBet = (betId: string) => {
      setBets((prev) => prev.filter((b) => b.id !== betId))
    }

    const setBetPayment = (betId: string, status: PaymentStatus) => {
      setBets((prev) =>
        prev.map((b) => (b.id === betId ? { ...b, paymentStatus: status } : b)),
      )
    }

    return {
      teams,
      users,
      games,
      bets,
      currentUser,
      getTeam,
      getUser,
      betsForGame,
      myBetsForGame,
      gameTotal,
      winnersForGame,
      prizePerWinner,
      login,
      register,
      logout,
      addTeam,
      addGame,
      addUser,
      closeGame,
      setBetPayment,
      placeBet,
      updateBet,
      removeBet,
    }
  }, [teams, users, games, bets, currentUser])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore deve ser usado dentro de StoreProvider')
  return ctx
}

export function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatKickoff(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
