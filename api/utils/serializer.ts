export function serializeJson<T>(value: T): string {
  return JSON.stringify(value)
}

export function deserializeJson<T>(value: string | null | undefined): T | null {
  if (value === null || value === undefined) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function serializeArray<T>(value: T[]): string {
  return JSON.stringify(value)
}

export function deserializeArray<T>(value: string | null | undefined): T[] {
  if (value === null || value === undefined) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
