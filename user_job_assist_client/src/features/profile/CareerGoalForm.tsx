import { useState, type FormEvent } from 'react'
import { saveCareerGoal } from '../../api/profile.api'
import type { CareerGoalInput, CareerProfile } from '../../api/types'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'

interface CareerGoalFormProps {
  initialProfile: CareerProfile | null
  submitLabel?: string
  onSaved: (profile: CareerProfile) => void
}

const EXPERIENCE_LEVELS = [
  'entry',
  'junior',
  'mid',
  'senior',
  'lead',
] as const

const JOB_TYPES = [
  { value: '', label: 'Any job type' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
] as const

export function CareerGoalForm({
  initialProfile,
  submitLabel = 'Save Career Goal',
  onSaved,
}: CareerGoalFormProps) {
  const [targetRole, setTargetRole] = useState(initialProfile?.targetRole ?? '')
  const [location, setLocation] = useState(initialProfile?.location ?? '')
  const [experienceLevel, setExperienceLevel] = useState(
    initialProfile?.experienceLevel ?? 'mid',
  )
  const [salaryMin, setSalaryMin] = useState(
    initialProfile?.salaryMin !== undefined ? String(initialProfile.salaryMin) : '',
  )
  const [jobType, setJobType] = useState(initialProfile?.jobType ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)

    const payload: CareerGoalInput = {
      targetRole: targetRole.trim(),
      location: location.trim(),
      experienceLevel: experienceLevel.trim(),
    }

    const parsedSalary = salaryMin.trim() ? Number(salaryMin.trim()) : undefined
    if (parsedSalary !== undefined && !Number.isNaN(parsedSalary) && parsedSalary > 0) {
      payload.salaryMin = parsedSalary
    }
    if (jobType.trim()) {
      payload.jobType = jobType.trim()
    }

    try {
      const data = await saveCareerGoal(payload)
      onSaved(data.profile)
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="stack-md" onSubmit={(event) => void handleSubmit(event)}>
      <ApiErrorAlert error={error} />

      <div className="grid-2">
        <div className="field">
          <label htmlFor="goal-target-role" className="field-label">
            Target Role *
          </label>
          <input
            id="goal-target-role"
            type="text"
            className="input"
            required
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
            placeholder="e.g. Frontend React Engineer"
          />
        </div>

        <div className="field">
          <label htmlFor="goal-location" className="field-label">
            Preferred Location *
          </label>
          <input
            id="goal-location"
            type="text"
            className="input"
            required
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Remote, New York, Bangalore"
          />
        </div>
      </div>

      <div className="grid-3">
        <div className="field">
          <label htmlFor="goal-experience" className="field-label">
            Experience Level *
          </label>
          <input
            id="goal-experience"
            list="experience-level-options"
            className="input"
            required
            value={experienceLevel}
            onChange={(event) => setExperienceLevel(event.target.value)}
            placeholder="e.g. mid, senior"
          />
          <datalist id="experience-level-options">
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="goal-job-type" className="field-label">
            Job Type (optional)
          </label>
          <select
            id="goal-job-type"
            className="select"
            value={jobType}
            onChange={(event) => setJobType(event.target.value)}
          >
            {JOB_TYPES.map((opt) => (
              <option key={opt.value || 'any'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="goal-salary" className="field-label">
            Minimum Salary (optional)
          </label>
          <input
            id="goal-salary"
            type="number"
            min={0}
            step={1000}
            className="input"
            value={salaryMin}
            onChange={(event) => setSalaryMin(event.target.value)}
            placeholder="e.g. 90000"
          />
        </div>
      </div>

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
