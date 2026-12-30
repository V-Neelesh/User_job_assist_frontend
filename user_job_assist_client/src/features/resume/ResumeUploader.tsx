import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { FileUp, Upload } from 'lucide-react'
import { uploadResume } from '../../api/resume.api'
import type { ResumeUploadResponse } from '../../api/types'
import { ApiErrorAlert } from '../../components/ui/ApiErrorAlert'
import { validateResumeFile } from '../../utils/fileValidation'

interface ResumeUploaderProps {
  onUploaded: (result: ResumeUploadResponse) => void
}

export function ResumeUploader({ onUploaded }: ResumeUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<unknown>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setError(null)
    if (!file) {
      setSelectedFile(null)
      return
    }

    const validationError = validateResumeFile(file)
    if (validationError) {
      setSelectedFile(null)
      setError(validationError)
      return
    }

    setSelectedFile(file)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!selectedFile) {
      setError('Please choose a .pdf or .docx resume file first.')
      return
    }

    setUploading(true)
    setError(null)
    try {
      const result = await uploadResume(selectedFile)
      setSelectedFile(null)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
      onUploaded(result)
    } catch (err) {
      setError(err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <form className="card stack-md" onSubmit={(event) => void handleSubmit(event)}>
      <div className="row">
        <FileUp size={18} color="var(--primary)" />
        <div>
          <h2 className="card-title">1. Upload Resume</h2>
          <p className="card-description">
            Upload a <code>.pdf</code> or <code>.docx</code> resume (max 5 MB).
          </p>
        </div>
      </div>

      <ApiErrorAlert error={error} />

      <div className="row">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          aria-label="Choose resume file"
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!selectedFile || uploading}
        >
          <Upload size={15} />
          {uploading ? 'Uploading & Parsing...' : 'Upload Resume'}
        </button>
      </div>

      {selectedFile && (
        <p className="small muted">
          Selected: <strong>{selectedFile.name}</strong> (
          {(selectedFile.size / 1024).toFixed(1)} KB)
        </p>
      )}
    </form>
  )
}
