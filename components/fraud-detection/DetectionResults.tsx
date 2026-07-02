'use client'

import type { FraudPredictionResponse } from '@/lib/types'

interface DetectionResultsProps {
  prediction: FraudPredictionResponse | null
}

export function DetectionResults({ prediction }: DetectionResultsProps) {
  if (!prediction) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-gray-600">Submit a transaction to see detection results</p>
      </div>
    )
  }

  const isFraudulent = prediction.status === 'Fraudulent'
  const bgColor = isFraudulent ? 'bg-red-50' : 'bg-green-50'
  const borderColor = isFraudulent ? 'border-red-200' : 'border-green-200'
  const textColor = isFraudulent ? 'text-red-900' : 'text-green-900'
  const labelColor = isFraudulent ? 'text-red-700' : 'text-green-700'
  const badgeBg = isFraudulent ? 'bg-red-100' : 'bg-green-100'

  return (
    <div className={`${bgColor} border ${borderColor} rounded-lg p-8`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className={`text-2xl font-bold ${labelColor}`}>Detection Result</h3>
        <span className={`${badgeBg} px-4 py-2 rounded-full font-semibold ${labelColor}`}>
          {isFraudulent ? '🚨 Alert' : '✓ Safe'}
        </span>
      </div>

      <div className="mb-6">
        <p className={`text-6xl font-bold ${labelColor}`}>{prediction.status}</p>
        <p className={`${textColor} text-sm mt-2`}>Classification Status</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white bg-opacity-50 rounded-lg p-4">
          <p className={`text-sm font-medium ${labelColor}`}>Fraud Probability</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-3xl font-bold text-gray-900">{prediction.fraud_probability.toFixed(2)}%</span>
          </div>
          <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${isFraudulent ? 'bg-red-600' : 'bg-green-600'}`}
              style={{ width: `${Math.min(prediction.fraud_probability, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white bg-opacity-50 rounded-lg p-4">
          <p className={`text-sm font-medium ${labelColor}`}>Confidence Level</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-3xl font-bold text-gray-900">
              {Math.abs(100 - prediction.fraud_probability).toFixed(2)}%
            </span>
          </div>
          <p className={`text-xs ${textColor} mt-2`}>Model confidence in this classification</p>
        </div>
      </div>

      {isFraudulent && (
        <div className="bg-red-100 bg-opacity-50 border border-red-300 rounded-lg p-4 mb-4">
          <div className="flex gap-3">
            <svg className="w-5 h-5 text-red-700 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" />
            </svg>
            <div>
              <p className="font-semibold text-red-900">Fraud Alert</p>
              <p className="text-sm text-red-800 mt-1">
                This transaction has been flagged as potentially fraudulent. Please review immediately and take appropriate action.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-gray-300 border-opacity-50 pt-4">
        <p className="text-xs text-gray-600">
          Timestamp: {prediction.timestamp ? new Date(prediction.timestamp).toLocaleString() : 'N/A'}
        </p>
      </div>
    </div>
  )
}
