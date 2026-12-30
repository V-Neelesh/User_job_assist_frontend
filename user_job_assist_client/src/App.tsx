import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './app/AuthProvider'
import { useAuth } from './app/authContext'
import { ProtectedRoute } from './app/ProtectedRoute'
import { AppShell } from './components/layout/AppShell'
import { CopilotPage } from './features/agent/CopilotPage'
import { ApplicationsPage } from './features/applications/ApplicationsPage'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { JobExplorerPage } from './features/jobs/JobExplorerPage'
import { OnboardingPage } from './features/profile/OnboardingPage'
import { ResumeStudioPage } from './features/resume/ResumeStudioPage'
import { SettingsPage } from './features/settings/SettingsPage'

function HomeRedirect() {
  const { profileMissing } = useAuth()
  return <Navigate to={profileMissing ? '/onboarding' : '/resume'} replace />
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomeRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <AppShell>
                  <OnboardingPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ResumeStudioPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute>
                <AppShell>
                  <JobExplorerPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ApplicationsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/copilot"
            element={
              <ProtectedRoute>
                <AppShell>
                  <CopilotPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <AppShell>
                  <SettingsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
