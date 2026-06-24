'use client'

import { useEffect } from 'react'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import { useMemoSummary } from '@/hooks/useMemoSummary'
import MarkdownViewer from './MarkdownViewer'

interface MemoDetailModalProps {
  isOpen: boolean
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
}

export default function MemoDetailModal({
  isOpen,
  memo,
  onClose,
  onEdit,
  onDelete,
}: MemoDetailModalProps) {
  const { summary, loading: summaryLoading, error: summaryError, summarize, reset } = useMemoSummary()

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    reset()
  }, [memo?.id, isOpen, reset])

  if (!isOpen || !memo) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      personal: 'bg-blue-100 text-blue-800',
      work: 'bg-green-100 text-green-800',
      study: 'bg-purple-100 text-purple-800',
      idea: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800',
    }
    return colors[category as keyof typeof colors] || colors.other
  }

  const handleDelete = () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      onDelete(memo.id)
      onClose()
    }
  }

  const handleEdit = () => {
    onEdit(memo)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memo-detail-title"
      data-testid="memo-detail-modal"
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1 min-w-0">
              <h2
                id="memo-detail-title"
                className="text-xl font-semibold text-gray-900 mb-3 break-words"
              >
                {memo.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
                >
                  {MEMO_CATEGORIES[memo.category as keyof typeof MEMO_CATEGORIES] ||
                    memo.category}
                </span>
                <span className="text-xs text-gray-500">
                  수정: {formatDate(memo.updatedAt)}
                </span>
                {memo.createdAt !== memo.updatedAt && (
                  <span className="text-xs text-gray-400">
                    작성: {formatDate(memo.createdAt)}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 ml-4 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
              aria-label="닫기"
              data-testid="memo-detail-close-btn"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mb-6">
            <MarkdownViewer content={memo.content} />
          </div>

          <div className="mb-6" data-testid="memo-detail-summary-section">
            <div className="flex items-center gap-3 mb-3">
              <button
                onClick={() => summarize(memo.title, memo.content)}
                disabled={summaryLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                data-testid="memo-detail-summarize-btn"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.84 3.84 0 01-.64 3.154H9.668a3.84 3.84 0 01-.64-3.154l-.346-.346z"
                  />
                </svg>
                {summaryLoading ? '요약 생성 중...' : summary ? '다시 요약' : 'AI 요약'}
              </button>
            </div>

            {summaryLoading && (
              <div
                className="flex items-center gap-2 text-sm text-gray-500"
                data-testid="memo-detail-summary-loading"
              >
                <svg
                  className="w-4 h-4 animate-spin text-blue-500"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Gemini가 요약 중입니다...
              </div>
            )}

            {summaryError && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                {summaryError}
              </p>
            )}

            {summary && !summaryLoading && (
              <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                <p className="text-xs font-medium text-blue-500 mb-1">AI 요약</p>
                <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
              </div>
            )}
          </div>

          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={handleDelete}
              className="flex-1 px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              data-testid="memo-detail-delete-btn"
            >
              삭제
            </button>
            <button
              onClick={handleEdit}
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
              data-testid="memo-detail-edit-btn"
            >
              편집
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
