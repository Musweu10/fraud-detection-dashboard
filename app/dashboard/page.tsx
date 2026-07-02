'use client'

import { useState, useEffect } from 'react'
import { TransactionForm } from '@/components/fraud-detection/TransactionForm'
import { DetectionResults } from '@/components/fraud-detection/DetectionResults'
import { AnalyticsDashboard } from '@/components/fraud-detection/AnalyticsDashboard'
import { TransactionFeed } from '@/components/fraud-detection/TransactionFeed'
import { CSVUpload } from '@/components/fraud-detection/CSVUpload'
import type { TransactionFeatures, FraudPredictionResponse } from '@/lib/types'

type TabType = 'entry' | 'csv' | 'feed' | 'analytics'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>('entry')
  const [lastPrediction, setLastPrediction] = useState<FraudPredictionResponse | null>(null)

  const handleFormSubmit = (features: TransactionFeatures, result: FraudPredictionResponse) => {
    setLastPrediction(result)
  }

  // Listen for CSV file upload from Transaction Entry tab
  useEffect(() => {
    const handleCSVReady = () => {
      console.log('[v0] CSV file ready, switching to CSV tab')
      setActiveTab('csv')
    }

    window.addEventListener('csv-file-ready', handleCSVReady)
    return () => window.removeEventListener('csv-file-ready', handleCSVReady)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Fraud Detection System</h1>
                <p className="text-sm text-gray-600">Sub-Saharan Africa Financial Network</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right text-sm">
                <p className="font-medium text-gray-900">System Status</p>
                <p className="text-green-600 font-semibold">🟢 Operational</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 -mb-px overflow-x-auto">
            {[
              { id: 'entry', label: 'Transaction Entry', icon: '📝' },
              { id: 'csv', label: 'Batch Upload', icon: '📁' },
              { id: 'feed', label: 'Monitoring Feed', icon: '📊' },
              { id: 'analytics', label: 'Analytics', icon: '📈' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`px-4 py-4 border-b-2 font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Entry Tab */}
        {activeTab === 'entry' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                <TransactionForm onSubmit={handleFormSubmit} />
              </div>
            </div>

            <div>
              <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm sticky top-24">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Last Result</h3>
                <DetectionResults prediction={lastPrediction} />
              </div>
            </div>
          </div>
        )}

        {/* CSV Upload Tab */}
        {activeTab === 'csv' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Batch CSV Upload</h2>
              <p className="text-gray-600 mt-1">
                Upload a CSV file containing multiple transactions for analysis. The system will send each transaction to the FastAPI backend for fraud detection.
              </p>
            </div>
            <CSVUpload />
          </div>
        )}

        {/* Feed Tab */}
        {activeTab === 'feed' && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Real-Time Monitoring Feed</h2>
              <p className="text-gray-600 mt-1">
                Live transaction monitoring showing recent transactions and their fraud detection status.
              </p>
            </div>
            <TransactionFeed />
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
              <p className="text-gray-600 mt-1">
                System performance metrics and fraud detection statistics.
              </p>
            </div>
            <AnalyticsDashboard />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-white mb-2">About This System</h3>
              <p className="text-sm">
                Advanced machine learning-powered fraud detection system designed for Sub-Saharan African financial institutions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">Security</h3>
              <ul className="text-sm space-y-1">
                <li>🔒 End-to-end encryption</li>
                <li>✓ GDPR compliant</li>
                <li>🛡️ Bank-grade security</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">Support</h3>
              <p className="text-sm">
                For technical support or questions about this system, please contact your financial institution&apos;s IT department.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8">
            <p className="text-center text-sm">
              © 2024 Fraud Detection System. All rights reserved. This is a prototype for demonstration purposes.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
