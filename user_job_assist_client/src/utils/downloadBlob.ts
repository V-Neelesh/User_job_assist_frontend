/** Triggers a browser download from an authenticated binary Blob response. */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Defer revoking slightly so the browser finishes initiating the download
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

/** Extracts filename from a Content-Disposition header when present. */
export function parseDownloadFilename(
  contentDisposition: string | null,
  fallbackName: string,
): string {
  if (!contentDisposition) {
    return fallbackName
  }

  const utf8Match = /filename\*=UTF-8''([^;\n]+)/i.exec(contentDisposition)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/['"]/g, '').trim())
    } catch {
      return utf8Match[1]
    }
  }

  const plainMatch = /filename=["']?([^"';\n]+)["']?/i.exec(contentDisposition)
  if (plainMatch?.[1]) {
    return plainMatch[1].trim()
  }

  return fallbackName
}
