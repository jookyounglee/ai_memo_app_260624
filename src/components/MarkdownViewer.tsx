'use client'

import dynamic from 'next/dynamic'
import '@uiw/react-markdown-preview/markdown.css'

const MarkdownPreview = dynamic(
  () =>
    import('@uiw/react-md-editor').then(mod => {
      const Preview = mod.default.Markdown
      return function MarkdownPreviewWrapper({
        source,
      }: {
        source: string
      }) {
        return <Preview source={source} />
      }
    }),
  { ssr: false }
)

interface MarkdownViewerProps {
  content: string
}

export default function MarkdownViewer({ content }: MarkdownViewerProps) {
  return (
    <div
      data-color-mode="light"
      className="wmde-markdown-var rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700"
      data-testid="markdown-viewer"
    >
      <MarkdownPreview source={content} />
    </div>
  )
}
