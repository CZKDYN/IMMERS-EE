export function downloadJson(filename: string, value: unknown) {
  downloadFile(filename, JSON.stringify(value, null, 2) + '\n', 'application/json')
}

export function downloadFile(filename: string, content: string, type: string) {
  const file = new Blob([content], { type })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
