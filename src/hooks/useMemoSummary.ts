'use client'

import { useState, useCallback } from 'react'
import { summarizeMemo } from '@/app/actions/summaryActions'

interface UseMemoSummaryReturn {
  summary: string | null
  loading: boolean
  error: string | null
  summarize: (title: string, content: string) => Promise<void>
  reset: () => void
}

export function useMemoSummary(): UseMemoSummaryReturn {
  const [summary, setSummary] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const summarize = useCallback(async (title: string, content: string) => {
    setLoading(true)
    setError(null)
    setSummary(null)

    try {
      const result = await summarizeMemo(title, content)

      if ('error' in result) {
        setError(result.error)
        return
      }

      setSummary(result.summary)
    } catch {
      setError('네트워크 오류가 발생했습니다. 다시 시도해 주세요.')
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setSummary(null)
    setLoading(false)
    setError(null)
  }, [])

  return { summary, loading, error, summarize, reset }
}
