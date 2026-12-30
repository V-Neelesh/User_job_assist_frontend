import { createContext, useContext } from 'react'
import type { CareerProfile, User } from '../api/types'

export interface AuthContextValue {
  user: User | null
  profile: CareerProfile | null
  profileMissing: boolean
  activeResumeId: string | null
  isInitializing: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  deleteAccount: () => Promise<void>
  refreshProfile: () => Promise<void>
  setProfileData: (profile: CareerProfile) => void
  setActiveResumeId: (resumeId: string | null) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
