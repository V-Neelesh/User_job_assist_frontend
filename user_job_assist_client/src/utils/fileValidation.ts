export const MAX_RESUME_BYTES = 5 * 1024 * 1024

const ALLOWED_EXTENSIONS = ['.pdf', '.docx'] as const
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

export function validateResumeFile(file: File): string | null {
  const lowerName = file.name.toLowerCase()
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
  const hasAllowedMime = file.type === '' || ALLOWED_MIME_TYPES.has(file.type)

  if (!hasAllowedExtension && !hasAllowedMime) {
    return 'Only .pdf or .docx files are supported.'
  }

  if (file.size > MAX_RESUME_BYTES) {
    return 'Resume file exceeds the 5 MB size limit.'
  }

  if (file.size === 0) {
    return 'Selected file is empty.'
  }

  return null
}
