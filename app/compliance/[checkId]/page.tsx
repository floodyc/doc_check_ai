'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

interface ComplianceCheck {
  id: string
  status: string
  creditsUsed: number
  createdAt: string
  completedAt: string | null
  overallCompliance: boolean | null
  complianceScore: number | null
  summary: string | null
  drawings: Array<{
    id: string
    fileName: string
    drawingType: string
    processingStatus: string
  }>
  complianceIssues: Array<{
    id: string
    code: string
    severity: string
    category: string
    title: string
    description: string
    recommendation: string | null
  }>
}

export default function ComplianceResults() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [check, setCheck] = useState<ComplianceCheck | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin')
      return
    }

    if (status === 'authenticated' && params.checkId) {
      fetchCheckResults()
      // Poll for updates if still processing
      const interval = setInterval(() => {
        if (check?.status === 'processing') {
          fetchCheckResults()
        }
      }, 5000)

      return () => clearInterval(interval)
    }
  }, [status, params.checkId, check?.status])

  const fetchCheckResults = async () => {
    try {
      const response = await fetch(`/api/compliance/${params.checkId}`)
      const data = await response.json()

      if (response.ok) {
        setCheck(data)
        setError(null)
      } else {
        setError(data.error || 'Failed to fetch results')
      }
    } catch (err) {
      setError('Failed to fetch results')
    } finally {
      setLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'major':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'minor':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'warning':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'envelope':
        return '🏠'
      case 'hvac':
        return '❄️'
      case 'lighting':
        return '💡'
      case 'plumbing':
        return '🚰'
      case 'renewable':
        return '☀️'
      default:
        return '📋'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    )
  }

  if (error || !check) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Check not found'}</p>
          <Link href="/dashboard" className="text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              DocCheck AI
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                Dashboard
              </Link>
              <div className="text-sm text-gray-600">
                Credits: <span className="font-semibold text-blue-600">{session?.user?.credits || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Compliance Check Results</h1>
          <p className="text-gray-600 mt-2">
            Check ID: {check.id} • {new Date(check.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Status */}
        {check.status === 'processing' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-4"></div>
              <div>
                <h3 className="font-semibold text-blue-900">Processing...</h3>
                <p className="text-blue-700">Your drawings are being analyzed. This may take a few minutes.</p>
              </div>
            </div>
          </div>
        )}

        {check.status === 'failed' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-red-900 mb-2">Processing Failed</h3>
            <p className="text-red-700">{check.summary || 'An error occurred while processing your files.'}</p>
          </div>
        )}

        {check.status === 'completed' && (
          <>
            {/* Overall Score */}
            <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {check.complianceScore?.toFixed(1)}%
                  </div>
                  <div className="text-gray-600">Compliance Score</div>
                </div>
                <div className="text-center">
                  <div className={`text-3xl font-bold mb-2 ${check.overallCompliance ? 'text-green-600' : 'text-red-600'}`}>
                    {check.overallCompliance ? '✓ COMPLIANT' : '✗ NON-COMPLIANT'}
                  </div>
                  <div className="text-gray-600">Overall Status</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    {check.complianceIssues.length}
                  </div>
                  <div className="text-gray-600">Issues Found</div>
                </div>
              </div>

              {check.summary && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-semibold mb-2">Summary</h3>
                  <p className="text-gray-700 whitespace-pre-line">{check.summary}</p>
                </div>
              )}
            </div>

            {/* Drawings */}
            <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
              <h2 className="text-xl font-semibold mb-4">Analyzed Drawings</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {check.drawings.map((drawing) => (
                  <div key={drawing.id} className="border rounded-lg p-4">
                    <div className="font-medium mb-1">{drawing.fileName}</div>
                    <div className="text-sm text-gray-600 capitalize">
                      {drawing.drawingType} • {drawing.processingStatus}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Issues */}
            {check.complianceIssues.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-8">
                <h2 className="text-xl font-semibold mb-6">Compliance Issues</h2>
                <div className="space-y-4">
                  {check.complianceIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className={`border rounded-lg p-6 ${getSeverityColor(issue.severity)}`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{getCategoryIcon(issue.category)}</span>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-lg">{issue.title}</h3>
                              <span className="text-xs font-mono bg-white px-2 py-1 rounded">
                                {issue.code}
                              </span>
                            </div>
                            <div className="text-sm capitalize opacity-75">
                              {issue.category} • {issue.severity}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h4 className="font-semibold mb-2 text-sm">Description:</h4>
                        <p className="text-sm">{issue.description}</p>
                      </div>

                      {issue.recommendation && (
                        <div>
                          <h4 className="font-semibold mb-2 text-sm">Recommendations:</h4>
                          <p className="text-sm whitespace-pre-line">{issue.recommendation}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
