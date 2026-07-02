'use client'

import Link from 'next/link'

export default function Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 text-white">
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center max-w-2xl mx-auto space-y-8">
          <div className="space-y-4">
            <div className="inline-block p-4 bg-white bg-opacity-10 rounded-lg backdrop-blur-sm">
              <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1C6.48 1 2 5.48 2 11s4.48 10 10 10 10-4.48 10-10S17.52 1 12 1zm-2 15l-5-5 1.41-1.41L10 12.17l7.59-7.59L19 6l-9 9z" />
              </svg>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold">Fraud Detection System</h1>
            <p className="text-xl text-blue-100">
              Advanced Machine Learning for Sub-Saharan African Financial Institutions
            </p>
          </div>

          <div className="space-y-4 text-blue-50">
            <div className="flex items-start gap-4">
              <span className="text-2xl">🔍</span>
              <div className="text-left">
                <h3 className="font-semibold text-lg">Real-Time Detection</h3>
                <p>Analyze transactions instantly using cutting-edge ML algorithms</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="text-2xl">📊</span>
              <div className="text-left">
                <h3 className="font-semibold text-lg">Comprehensive Analytics</h3>
                <p>Track system performance with detailed metrics and insights</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="text-2xl">📱</span>
              <div className="text-left">
                <h3 className="font-semibold text-lg">Mobile-Ready</h3>
                <p>Optimized for field use across all devices and screen sizes</p>
              </div>
            </div>
          </div>

          <div className="pt-8">
            <Link
              href="/dashboard"
              className="inline-block px-8 py-4 bg-white text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors shadow-lg text-lg"
            >
              Access Dashboard →
            </Link>
          </div>

          <div className="text-blue-200 text-sm pt-8 border-t border-blue-400 border-opacity-30">
            <p>🏦 Prototype System | Designed for Financial Security</p>
          </div>
        </div>
      </div>
    </main>
  )
}
