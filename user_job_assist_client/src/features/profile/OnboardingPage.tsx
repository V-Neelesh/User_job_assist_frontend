import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Target } from 'lucide-react'
import { useAuth } from '../../app/authContext'
import type { CareerProfile } from '../../api/types'
import { CareerGoalForm } from './CareerGoalForm'

export function OnboardingPage() {
  const { profile, profileMissing, setProfileData } = useAuth()
  const navigate = useNavigate()
  const [savedNotice, setSavedNotice] = useState(false)

  function handleSaved(nextProfile: CareerProfile) {
    const wasMissing = profileMissing
    setProfileData(nextProfile)
    if (wasMissing) {
      navigate('/resume', { replace: true })
      return
    }
    setSavedNotice(true)
  }

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {profileMissing ? 'Set Your Career Goal' : 'Career Goal & Preferences'}
          </h1>
          <p className="page-subtitle">
            Used by Resume Studio to score your resume fit and by Job Explorer to
            rank matching roles.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div className="alert alert-success row-between">
          <span className="row">
            <CheckCircle2 size={17} />
            Career goal updated.
          </span>
          <Link to="/resume" className="btn btn-secondary btn-sm">
            Go to Resume Studio
          </Link>
        </div>
      )}

      <div className="card stack-md">
        <div className="row">
          <Target size={18} color="var(--primary)" />
          <h2 className="card-title">Target Role &amp; Preferences</h2>
        </div>

        <CareerGoalForm
          key={profile?.updatedAt ?? profile?.id ?? (profileMissing ? 'new' : 'loaded')}
          initialProfile={profile}
          submitLabel={profileMissing ? 'Save & Continue to Resume Studio' : 'Update Career Goal'}
          onSaved={handleSaved}
        />
      </div>
    </div>
  )
}
