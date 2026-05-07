import JSZip from 'jszip'

export async function createZip(files: { name: string; content: string | Blob }[]): Promise<Blob> {
  const zip = new JSZip()
  for (const file of files) {
    zip.file(file.name, file.content)
  }
  return zip.generateAsync({ type: 'blob' })
}

export async function extractZip(blob: Blob): Promise<Map<string, string>> {
  const zip = new JSZip()
  const contents = await zip.loadAsync(blob)
  const files = new Map<string, string>()
  for (const [name, file] of Object.entries(contents.files)) {
    if (!file.dir) {
      const text = await file.async('string')
      files.set(name, text)
    }
  }
  return files
}

export async function extractZipBlobs(blob: Blob): Promise<Map<string, Blob>> {
  const zip = new JSZip()
  const contents = await zip.loadAsync(blob)
  const files = new Map<string, Blob>()
  for (const [name, file] of Object.entries(contents.files)) {
    if (!file.dir) {
      const data = await file.async('blob')
      files.set(name, data)
    }
  }
  return files
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
