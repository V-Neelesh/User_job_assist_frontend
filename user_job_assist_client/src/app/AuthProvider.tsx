import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  deleteCurrentUser,
  getCurrentUser,
  loginUser,
  registerUser,
} from '../api/auth.api'
import { setUnauthorizedHandler } from '../api/client'
import { getProfile } from '../api/profile.api'
import type { CareerProfile, User } from '../api/types'
import { ApiClientError } from '../utils/errorParser'
import {
  clearAccessToken,
  clearSavedResumeId,
  getAccessToken,
  getSavedResumeId,
  setAccessToken,
  setSavedResumeId,
} from '../utils/tokenStorage'
import { AuthContext } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<CareerProfile | null>(null)
  const [profileMissing, setProfileMissing] = useState(false)
  const [activeResumeId, setActiveResumeState] = useState<string | null>(null)
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getAccessToken()))

  const resetSessionState = useCallback(() => {
    clearAccessToken()
    setUser(null)
    setProfile(null)
    setProfileMissing(false)
    setActiveResumeState(null)
  }, [])

  const loadProfileSafe = useCallback(async () => {
    try {
      const result = await getProfile()
      setProfile(result.profile)
      setProfileMissing(false)
    } catch (error) {
      if (error instanceof ApiClientError && error.isProfileNotFound) {
        setProfile(null)
        setProfileMissing(true)
        return
      }
      // Keep profileMissing false on transient errors so user isn't falsely redirected
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      resetSessionState()
    })
    return () => setUnauthorizedHandler(null)
  }, [resetSessionState])

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      return
    }

    let cancelled = false
    async function hydrate() {
      try {
        const me = await getCurrentUser()
        if (cancelled) return
        setUser(me.user)
        setActiveResumeState(getSavedResumeId(me.user.id))
        await loadProfileSafe()
      } catch {
        if (!cancelled) {
          resetSessionState()
        }
      } finally {
        if (!cancelled) {
          setIsInitializing(false)
        }
      }
    }

    void hydrate()
    return () => {
      cancelled = true
    }
  }, [loadProfileSafe, resetSessionState])

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await loginUser({ email, password })
      setAccessToken(data.accessToken)
      setUser(data.user)
      setActiveResumeState(getSavedResumeId(data.user.id))
      await loadProfileSafe()
    },
    [loadProfileSafe],
  )

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      // Backend /auth/register does not return a JWT; log in right away.
      await registerUser({ name, email, password })
      await login(email, password)
    },
    [login],
  )

  const logout = useCallback(() => {
    resetSessionState()
  }, [resetSessionState])

  const deleteAccount = useCallback(async () => {
    const currentUserId = user?.id
    await deleteCurrentUser()
    if (currentUserId) {
      clearSavedResumeId(currentUserId)
    }
    resetSessionState()
  }, [resetSessionState, user?.id])

  const setProfileData = useCallback((nextProfile: CareerProfile) => {
    setProfile(nextProfile)
    setProfileMissing(false)
  }, [])

  const setActiveResumeId = useCallback(
    (resumeId: string | null) => {
      setActiveResumeState(resumeId)
      if (!user) return
      if (resumeId) {
        setSavedResumeId(user.id, resumeId)
      } else {
        clearSavedResumeId(user.id)
      }
    },
    [user],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        profileMissing,
        activeResumeId,
        isInitializing,
        login,
        register,
        logout,
        deleteAccount,
        refreshProfile: loadProfileSafe,
        setProfileData,
        setActiveResumeId,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
