import { create } from 'zustand'
import {
  type Reaction,
  type Disturbance,
  type Difficulty,
  type GamePhase,
  type GuessDirection,
  type RoundResult,
  REACTIONS,
  DIFFICULTY_CONFIG,
  generateDisturbance,
} from '@/data/reactions'

interface GameState {
  phase: GamePhase
  difficulty: Difficulty
  currentReaction: Reaction | null
  currentDisturbance: Disturbance | null
  round: number
  totalRounds: number
  score: number
  streak: number
  maxStreak: number
  history: RoundResult[]
  lastGuess: GuessDirection | null
  lastCorrect: boolean | null
  guessStartTime: number
  usedReactionIds: string[]

  startGame: (difficulty: Difficulty) => void
  triggerDisturbance: () => void
  submitGuess: (guess: GuessDirection) => void
  nextRound: () => void
  resetGame: () => void
}

function pickReaction(usedIds: string[]): Reaction {
  const available = REACTIONS.filter((r) => !usedIds.includes(r.id))
  if (available.length === 0) {
    return REACTIONS[Math.floor(Math.random() * REACTIONS.length)]
  }
  return available[Math.floor(Math.random() * available.length)]
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'start',
  difficulty: 'medium',
  currentReaction: null,
  currentDisturbance: null,
  round: 0,
  totalRounds: 5,
  score: 0,
  streak: 0,
  maxStreak: 0,
  history: [],
  lastGuess: null,
  lastCorrect: null,
  guessStartTime: 0,
  usedReactionIds: [],

  startGame: (difficulty: Difficulty) => {
    const config = DIFFICULTY_CONFIG[difficulty]
    const reaction = pickReaction([])
    const disturbance = generateDisturbance(reaction, difficulty)
    set({
      phase: 'playing',
      difficulty,
      currentReaction: reaction,
      currentDisturbance: disturbance,
      round: 1,
      totalRounds: config.rounds,
      score: 0,
      streak: 0,
      maxStreak: 0,
      history: [],
      lastGuess: null,
      lastCorrect: null,
      guessStartTime: Date.now(),
      usedReactionIds: [reaction.id],
    })
    setTimeout(() => {
      set({ phase: 'guessing' })
    }, 1500)
  },

  triggerDisturbance: () => {
    const { difficulty, usedReactionIds } = get()
    const reaction = pickReaction(usedReactionIds)
    const disturbance = generateDisturbance(reaction, difficulty)
    set({
      phase: 'playing',
      currentReaction: reaction,
      currentDisturbance: disturbance,
      guessStartTime: Date.now(),
      usedReactionIds: [...usedReactionIds, reaction.id],
    })
    setTimeout(() => {
      set({ phase: 'guessing' })
    }, 1500)
  },

  submitGuess: (guess: GuessDirection) => {
    const { currentDisturbance, score, streak, maxStreak, round, totalRounds, currentReaction, guessStartTime, history } = get()
    if (!currentDisturbance || !currentReaction) return

    const correct = guess === currentDisturbance.direction
    const timeTaken = (Date.now() - guessStartTime) / 1000
    const speedBonus = timeTaken <= 5 ? 50 : 0
    const newStreak = correct ? streak + 1 : 0
    const streakMultiplier = Math.min(newStreak, 5)
    const pointsEarned = correct ? 100 * streakMultiplier + speedBonus : 0

    const result: RoundResult = {
      round,
      reaction: currentReaction,
      disturbance: currentDisturbance,
      userGuess: guess,
      correct,
      timeTaken,
    }

    set({
      phase: 'result',
      lastGuess: guess,
      lastCorrect: correct,
      score: score + pointsEarned,
      streak: newStreak,
      maxStreak: Math.max(maxStreak, newStreak),
      history: [...history, result],
    })
  },

  nextRound: () => {
    const { round, totalRounds } = get()
    if (round >= totalRounds) {
      set({ phase: 'settlement' })
    } else {
      set({ round: round + 1 })
      get().triggerDisturbance()
    }
  },

  resetGame: () => {
    set({
      phase: 'start',
      currentReaction: null,
      currentDisturbance: null,
      round: 0,
      totalRounds: 5,
      score: 0,
      streak: 0,
      maxStreak: 0,
      history: [],
      lastGuess: null,
      lastCorrect: null,
      usedReactionIds: [],
    })
  },
}))
