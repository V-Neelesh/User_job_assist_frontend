import { useCallback, useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import {
  analyzeResume,
  getResume,
  getResumeQuestions,
  getResumeVersions,
  rewriteResume,
  saveResumeAnswers,
} from '../../api/resume.api'
import type {
  ClarifyingAnswer,
  ClarifyingQuestion,
  ResumeAnalysisResult,
  ResumeDetail,
  ResumeRewriteResponse,
  ResumeUploadResponse,
  ResumeVersion,
} from '../../api/types'
import { useAuth } from '../../app/authContext'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { ApiClientError } from '../../utils/errorParser'
import { QuestionsForm } from './QuestionsForm'
import { ResumeAnalysis } from './ResumeAnalysis'
import { ResumeUploader } from './ResumeUploader'
import { RewriteReview } from './RewriteReview'
import { VersionHistory } from './VersionHistory'

export function ResumeStudioPage() {
  const { activeResumeId, setActiveResumeId } = useAuth()

  const [currentResume, setCurrentResume] = useState<ResumeDetail | null>(null)
  const [previousResume, setPreviousResume] = useState<ResumeDetail | null>(null)
  const [versions, setVersions] = useState<ResumeVersion[]>([])
  const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(null)
  const [questions, setQuestions] = useState<ClarifyingQuestion[]>([])
  const [rewriteResult, setRewriteResult] =
    useState<ResumeRewriteResponse | null>(null)

  const [loadingResume, setLoadingResume] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [savingAnswers, setSavingAnswers] = useState(false)
  const [answersSaved, setAnswersSaved] = useState(false)
  const [rewriting, setRewriting] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const loadResumeBundle = useCallback(
    async (resumeId: string) => {
      setLoadingResume(true)
      setError(null)
      try {
        const [detail, versionData] = await Promise.all([
          getResume(resumeId),
          getResumeVersions(resumeId),
        ])
        setCurrentResume(detail)
        setVersions(versionData.versions)
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 404) {
          setActiveResumeId(null)
          setCurrentResume(null)
          setVersions([])
        }
        setError(err)
      } finally {
        setLoadingResume(false)
      }
    },
    [setActiveResumeId],
  )

  useEffect(() => {
    if (!activeResumeId) return
    if (currentResume?.resumeId === activeResumeId) return

    let cancelled = false
    async function fetchBundle(resumeId: string) {
      try {
        const [detail, versionData] = await Promise.all([
          getResume(resumeId),
          getResumeVersions(resumeId),
        ])
        if (cancelled) return
        setCurrentResume(detail)
        setVersions(versionData.versions)
      } catch (err) {
        if (cancelled) return
        if (err instanceof ApiClientError && err.status === 404) {
          setActiveResumeId(null)
          setCurrentResume(null)
          setVersions([])
        }
        setError(err)
      } finally {
        if (!cancelled) setLoadingResume(false)
      }
    }

    void fetchBundle(activeResumeId)
    return () => {
      cancelled = true
    }
  }, [activeResumeId, currentResume?.resumeId, setActiveResumeId])

  async function handleUploaded(result: ResumeUploadResponse) {
    setError(null)
    setAnalysis(null)
    setQuestions([])
    setAnswersSaved(false)
    setRewriteResult(null)
    setPreviousResume(null)
    setActiveResumeId(result.resumeId)

    setCurrentResume({
      resumeId: result.resumeId,
      version: 1,
      source: 'upload',
      parsed: result.parsed,
    })

    try {
      const versionData = await getResumeVersions(result.resumeId)
      setVersions(versionData.versions)
    } catch {
      // Versions list will refresh on subsequent actions if backend creates it lazily
    }
  }

  async function handleAnalyze() {
    if (!activeResumeId) return
    setAnalyzing(true)
    setError(null)
    try {
      const result = await analyzeResume(activeResumeId)
      setAnalysis(result)
      const versionData = await getResumeVersions(activeResumeId)
      setVersions(versionData.versions)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setActiveResumeId(null)
        setCurrentResume(null)
        setVersions([])
      }
      setError(err)
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleLoadQuestions() {
    if (!activeResumeId) return
    setLoadingQuestions(true)
    setError(null)
    try {
      const data = await getResumeQuestions(activeResumeId)
      setQuestions(data.questions)
      setAnswersSaved(false)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setActiveResumeId(null)
        setCurrentResume(null)
        setVersions([])
      }
      setError(err)
    } finally {
      setLoadingQuestions(false)
    }
  }

  async function handleSaveAnswers(answers: ClarifyingAnswer[]) {
    if (!activeResumeId) return
    if (answers.length === 0) {
      setError('Please answer at least one question before saving.')
      return
    }
    setSavingAnswers(true)
    setError(null)
    try {
      await saveResumeAnswers(activeResumeId, answers)
      setAnswersSaved(true)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setActiveResumeId(null)
        setCurrentResume(null)
        setVersions([])
      }
      setError(err)
    } finally {
      setSavingAnswers(false)
    }
  }

  async function handleRewrite() {
    if (!activeResumeId) return
    setRewriting(true)
    setError(null)
    if (currentResume) {
      setPreviousResume(currentResume)
    }

    try {
      const result = await rewriteResume(activeResumeId)
      setRewriteResult(result)
      setActiveResumeId(result.newResumeId)
      await loadResumeBundle(result.newResumeId)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setActiveResumeId(null)
        setCurrentResume(null)
        setVersions([])
      }
      setError(err)
    } finally {
      setRewriting(false)
    }
  }

  async function handleSelectVersion(resumeId: string) {
    setActiveResumeId(resumeId)
    setRewriteResult(null)
    setAnalysis(null)
    await loadResumeBundle(resumeId)
  }

  const pipelineSteps = [
    { label: '1. Upload', done: Boolean(currentResume) },
    { label: '2. Analyze', done: Boolean(analysis) },
    { label: '3. Clarify Q&A', done: answersSaved },
    { label: '4. Rewrite', done: Boolean(rewriteResult) },
    { label: '5. Export', done: versions.length > 0 },
  ]

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Resume Studio</h1>
          <p className="page-subtitle">
            Upload your resume, check career-goal fit, answer honest clarifying
            questions, and download grounded PDF/DOCX versions.
          </p>
        </div>
      </div>

      <div className="stepper">
        {pipelineSteps.map((step) => (
          <div
            key={step.label}
            className={`step-pill ${step.done ? 'done' : ''}`}
          >
            {step.done && <Check size={14} />}
            <span>{step.label}</span>
          </div>
        ))}
      </div>

      <ApiErrorAlert error={error} onDismiss={() => setError(null)} />

      <ResumeUploader onUploaded={(res) => void handleUploaded(res)} />

      {loadingResume && (
        <div className="card">
          <p className="small muted">Loading resume details...</p>
        </div>
      )}

      {activeResumeId && (
        <>
          <ResumeAnalysis
            analysis={analysis}
            analyzing={analyzing}
            onAnalyze={() => void handleAnalyze()}
          />

          <QuestionsForm
            questions={questions}
            loadingQuestions={loadingQuestions}
            savingAnswers={savingAnswers}
            answersSaved={answersSaved}
            onLoadQuestions={() => void handleLoadQuestions()}
            onSaveAnswers={(answers) => void handleSaveAnswers(answers)}
          />

          <RewriteReview
            previousResume={previousResume}
            currentResume={currentResume}
            rewriteResult={rewriteResult}
            rewriting={rewriting}
            onRewrite={() => void handleRewrite()}
          />

          <VersionHistory
            versions={versions}
            activeResumeId={activeResumeId}
            onSelectVersion={(id) => void handleSelectVersion(id)}
            onError={setError}
          />
        </>
      )}
    </div>
  )
}
