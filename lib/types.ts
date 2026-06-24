export type Team = {
  id: string
  name: string
  code: string // sigla de 3 letras, ex: BRA
}

export type User = {
  id: string
  fullName: string
  login: string
  password: string
  isAdmin: boolean
}

export type GameStatus = 'open' | 'closed'

export type Game = {
  id: string
  homeTeamId: string
  awayTeamId: string
  betValue: number
  kickoff: string // ISO datetime
  status: GameStatus
  resultHome: number | null
  resultAway: number | null
}

export type PaymentStatus = 'pending' | 'paid'

export type Bet = {
  id: string
  gameId: string
  userId: string
  scoreHome: number
  scoreAway: number
  paymentStatus: PaymentStatus
  createdAt: string
}
