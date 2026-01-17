'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    price: 10,
    features: [
      '100 credits',
      '10 compliance checks',
      'PDF & Image support',
      'Detailed reports',
    ],
  },
  {
    id: 'professional',
    name: 'Professional Pack',
    credits: 500,
    price: 45,
    popular: true,
    features: [
      '500 credits',
      '50 compliance checks',
      'PDF & Image support',
      'Detailed reports',
      '10% discount',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 1000,
    price: 80,
    features: [
      '1000 credits',
      '100 compliance checks',
      'PDF & Image support',
      'Detailed reports',
      '20% discount',
      'Priority support',
    ],
  },
]

export default function Pricing() {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const handlePurchase = async (packageId: string) => {
    if (!session) {
      router.push('/api/auth/signin')
      return
    }

    setLoading(packageId)

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ packageId }),
      })

      const data = await response.json()

      if (response.ok && data.url) {
        window.location.href = data.url
      } else {
        alert(data.error || 'Failed to create checkout session')
        setLoading(null)
      }
    } catch (error) {
      console.error('Purchase error:', error)
      alert('Failed to initiate purchase')
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              DocCheck AI
            </Link>
            <div className="flex items-center gap-4">
              {session ? (
                <>
                  <Link
                    href="/dashboard"
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <div className="text-sm text-gray-600">
                    Credits: <span className="font-semibold text-blue-600">{session.user?.credits || 0}</span>
                  </div>
                </>
              ) : (
                <Link
                  href="/api/auth/signin"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Credit-Based Pricing
          </h1>
          <p className="text-xl text-gray-600">
            Pay only for what you use. No subscriptions, no hidden fees.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Each compliance check costs 10 credits
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {CREDIT_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative bg-white rounded-2xl shadow-lg p-8 ${
                pkg.popular ? 'ring-2 ring-blue-600' : ''
              }`}
            >
              {pkg.popular && (
                <div className="absolute top-0 right-8 -translate-y-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {pkg.name}
                </h3>
                <div className="flex items-baseline">
                  <span className="text-5xl font-bold text-gray-900">
                    ${pkg.price}
                  </span>
                  <span className="text-gray-500 ml-2">USD</span>
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  ${(pkg.price / pkg.credits).toFixed(2)} per credit
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {pkg.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <svg
                      className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePurchase(pkg.id)}
                disabled={loading === pkg.id}
                className={`w-full rounded-lg px-6 py-3 font-semibold transition-colors ${
                  pkg.popular
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading === pkg.id ? 'Processing...' : 'Purchase Now'}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-lg mb-2">
                How many credits do I need?
              </h3>
              <p className="text-gray-600">
                Each compliance check costs 10 credits, regardless of the number of drawings uploaded.
                You can check multiple drawings in a single compliance check.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-lg mb-2">
                Do credits expire?
              </h3>
              <p className="text-gray-600">
                No, your credits never expire. Use them whenever you need them.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-lg mb-2">
                What file formats are supported?
              </h3>
              <p className="text-gray-600">
                We support PDF files and common image formats (PNG, JPG). Our OCR technology
                can extract text from both digital and scanned drawings.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-lg mb-2">
                Can I get a refund?
              </h3>
              <p className="text-gray-600">
                Yes, we offer a 30-day money-back guarantee if you're not satisfied with our service.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t mt-32 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-600">
            © 2026 DocCheck AI. Building compliance made simple.
          </p>
        </div>
      </footer>
    </div>
  )
}
