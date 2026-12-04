import { useState } from 'react'

export function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? fallback : JSON.parse(saved) as T
    } catch {
      return fallback
    }
  })

  function save(next: T) {
    setValue(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Keep the current session usable when browser storage is unavailable.
    }
  }

  return [value, save] as const
}
