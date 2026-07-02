'use client'

import { useState, useRef, useEffect } from 'react'
import type { TransactionFeatures, FraudPredictionResponse } from '@/lib/types'
import { predictFraud } from '@/lib/api-client'

interface TransactionFormProps {
  onSubmit: (features: TransactionFeatures, result: FraudPredictionResponse) => void
}

export function TransactionForm({ onSubmit }: TransactionFormProps) {
  const [formData, setFormData] = useState<Partial<TransactionFeatures>>({
    amount: '',
    time: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  
  useEffect(() => {
    // Set initial date only on the client to prevent SSR hydration mismatch
    setFormData(prev => ({
      ...prev,
      time: new Date().toISOString().slice(0, 16)
    }))
  }, [])
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || '' : value,
    }))
  }

  const handleFeatureChange = (featureName: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [featureName]: value === '' ? '' : parseFloat(value),
    }))
  }

  const validateForm = () => {
    if (!formData.amount || formData.amount <= 0) {
      setError('Amount must be greater than 0')
      return false
    }
    if (!formData.time) {
      setError('Time is required')
      return false
    }

    // Check all features are filled
    for (let i = 1; i <= 28; i++) {
      const featureName = `v${i}` as keyof TransactionFeatures
      if (!(featureName in formData) || formData[featureName] === '' || formData[featureName] === undefined) {
        setError(`All features (V1-V28) must be filled`)
        return false
      }
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    try {
      const result = await predictFraud(formData as TransactionFeatures)
      onSubmit(formData as TransactionFeatures, result)
      setFormData({
        amount: '',
        time: new Date().toISOString().slice(0, 16),
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process transaction. Please try again.'
      setError(errorMessage)
      console.error('[v0] Transaction analysis error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const features = Array.from({ length: 28 }, (_, i) => `v${i + 1}`)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (USD)</label>
            <input
              type="number"
              name="amount"
              step="0.01"
              min="0"
              value={formData.amount ?? ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="0.00"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Transaction Time</label>
            <input
              type="datetime-local"
              name="time"
              value={formData.time ?? ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Anonymized Features</h3>
        <p className="text-sm text-gray-500 mb-4">
          These 28 features (V1–V28) are anonymized PCA-transformed values derived from the original transaction attributes.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {features.map((featureName) => (
            <div key={featureName}>
              <label className="block text-xs font-medium text-gray-700 mb-1 uppercase">{featureName}</label>
              <input
                type="number"
                step="0.1"
                value={formData[featureName as keyof TransactionFeatures] ?? ''}
                onChange={(e) => handleFeatureChange(featureName, e.target.value)}
                className="w-full px-2 py-1 border border-gray-300 bg-white rounded text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="0"
                disabled={isLoading}
              />
            </div>
          ))}
        </div>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">{error}</div>}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-md transition-colors"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2" opacity="0.25" />
              <path d="M4 12a8 8 0 018-8v0m0 16a8 8 0 01-8-8m16 0a8 8 0 01-8 8v0m0-16a8 8 0 018 8" strokeWidth="2" />
            </svg>
            Analyzing Transaction...
          </span>
        ) : (
          'Analyze Transaction'
        )}
      </button>

      <div className="pt-4 border-t border-input">
        <p className="text-sm text-muted-foreground mb-3">or upload a CSV file to analyze multiple transactions at once</p>
        <div className="text-center">
          <label className="inline-flex items-center justify-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md transition-colors cursor-pointer">
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  try {
                    // Store the file in sessionStorage for the CSV Upload tab to access
                    const reader = new FileReader()
                    
                    reader.onload = (event) => {
                      try {
                        const result = event.target?.result
                        if (!result) {
                          throw new Error('FileReader result is empty')
                        }
                        
                        const csvContent = result as string
                        sessionStorage.setItem('csvFileToProcess', csvContent)
                        sessionStorage.setItem('csvFileName', file.name)
                        
                        console.log('[v0] CSV file stored in sessionStorage:', file.name)
                        
                        // Dispatch event and navigate
                        window.dispatchEvent(new CustomEvent('csv-file-ready', { detail: { file } }))
                        window.location.hash = 'csv-tab'
                      } catch (err) {
                        console.error('[v0] Error storing CSV file:', err)
                        alert('Error processing CSV file. Please try again.')
                      }
                    }
                    
                    reader.onerror = () => {
                      console.error('[v0] FileReader error occurred')
                      alert('Error reading file. Please try again.')
                    }
                    
                    console.log('[v0] Starting to read CSV file:', file.name)
                    reader.readAsText(file)
                  } catch (err) {
                    console.error('[v0] Error in file upload handler:', err)
                    alert('Error reading CSV file. Please try again.')
                  }
                }
              }}
            />
            <span className="mr-2">📁</span>
            Upload CSV File
          </label>
          <p className="text-xs text-gray-500 mt-2">or click to select a file</p>
        </div>
      </div>
    </form>
  )
}
