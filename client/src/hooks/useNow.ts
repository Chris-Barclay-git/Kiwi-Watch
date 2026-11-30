import { useEffect, useState } from 'react'

// The current time, updated on a timer so things that depend on it keep moving.
export function useNow(everyMs: number): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), everyMs)
    return () => clearInterval(timerId)
  }, [everyMs])

  return now
}
