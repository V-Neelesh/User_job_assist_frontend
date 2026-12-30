import { apiDownloadBlob, apiRequest } from './client'
import type {
  ClarifyingAnswer,
  ClarifyingQuestion,
  ResumeAnalysisResult,
  ResumeDetail,
  ResumeRewriteResponse,
  ResumeUploadResponse,
  ResumeVersion,
} from './types'

export function uploadResume(file: File): Promise<ResumeUploadResponse> {
  const formData = new FormData()
  formData.append('resume', file)

  return apiRequest<ResumeUploadResponse>('/resume/upload', {
    method: 'POST',
    body: formData,
  })
}

export function getResume(resumeId: string): Promise<ResumeDetail> {
  return apiRequest<ResumeDetail>(`/resume/${encodeURIComponent(resumeId)}`, {
    method: 'GET',
  })
}

export function analyzeResume(resumeId: string): Promise<ResumeAnalysisResult> {
  return apiRequest<ResumeAnalysisResult>(
    `/resume/${encodeURIComponent(resumeId)}/analyze`,
    {
      method: 'POST',
    },
  )
}

export function getResumeQuestions(
  resumeId: string,
): Promise<{ questions: ClarifyingQuestion[] }> {
  return apiRequest<{ questions: ClarifyingQuestion[] }>(
    `/resume/${encodeURIComponent(resumeId)}/questions`,
    {
      method: 'GET',
    },
  )
}

export function saveResumeAnswers(
  resumeId: string,
  answers: ClarifyingAnswer[],
): Promise<{ saved: boolean }> {
  return apiRequest<{ saved: boolean }>(
    `/resume/${encodeURIComponent(resumeId)}/answers`,
    {
      method: 'POST',
      body: { answers },
    },
  )
}

export function rewriteResume(resumeId: string): Promise<ResumeRewriteResponse> {
  return apiRequest<ResumeRewriteResponse>(
    `/resume/${encodeURIComponent(resumeId)}/rewrite`,
    {
      method: 'POST',
    },
  )
}

export function getResumeVersions(
  resumeId: string,
): Promise<{ versions: ResumeVersion[] }> {
  return apiRequest<{ versions: ResumeVersion[] }>(
    `/resume/${encodeURIComponent(resumeId)}/versions`,
    {
      method: 'GET',
    },
  )
}

export function downloadResumeFile(
  resumeId: string,
  format: 'pdf' | 'docx',
): Promise<{ blob: Blob; filename: string }> {
  return apiDownloadBlob(
    `/resume/${encodeURIComponent(resumeId)}/download?format=${format}`,
    `resume-${resumeId}.${format}`,
  )
}
