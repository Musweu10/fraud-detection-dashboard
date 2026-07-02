'use client'

import { useState, useRef, useEffect } from 'react'
import type { FraudPredictionResponse } from '@/lib/types'
import { predictFraudCSV, predictFraudCSVMock } from '@/lib/api-client'

interface CSVResult {
  rowNumber: number
  prediction: FraudPredictionResponse
  error?: string
}

interface CSVSummary {
  totalTransactions: number
  legitimateCount: number
  fraudulentCount: number
  highestFraudProbability: number
}

const REQUIRED_COLUMNS = ['time', 'amount', ...Array.from({ length: 28 }, (_, i) => `v${i + 1}`)]

function parseCSV(text: string): string[][] {
  const lines = text.trim().split('\n')
  const result: string[][] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const row: string[] = []
    let current = ''
    let insideQuotes = false

    for (let j = 0; j < line.length; j++) {
      const char = line[j]
      const nextChar = line[j + 1]

      if (char === '"') {
        if (insideQuotes && nextChar === '"') {
          current += '"'
          j++
        } else {
          insideQuotes = !insideQuotes
        }
      } else if (char === ',' && !insideQuotes) {
        row.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }

    row.push(current.trim())
    result.push(row)
  }

  return result
}

export function CSVUpload() {
  const [results, setResults] = useState<CSVResult[]>([])
  const [summary, setSummary] = useState<CSVSummary | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropZoneRef = useRef<HTMLDivElement>(null)

  // Auto-process CSV file if uploaded from Transaction Entry tab
  useEffect(() => {
    const csvData = sessionStorage.getItem('csvFileToProcess')
    if (csvData && !results.length && !isLoading) {
      const fileName = sessionStorage.getItem('csvFileName') || 'uploaded.csv'
      console.log('[v0] Auto-processing CSV file from Transaction Entry tab:', fileName)
      
      // Simulate file upload event
      const event = {
        target: {
          files: [new File([csvData], fileName, { type: 'text/csv' })],
        },
      } as unknown as React.ChangeEvent<HTMLInputElement>
      
      // Process the file
      handleFileUpload(event)
      
      // Clear sessionStorage
      sessionStorage.removeItem('csvFileToProcess')
      sessionStorage.removeItem('csvFileName')
    }
  }, [])

  const validateColumns = (headers: string[]): string[] => {
    const headersLower = headers.map((h) => h.toLowerCase().trim())
    const missing = REQUIRED_COLUMNS.filter((col) => !headersLower.includes(col))
    return missing
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        const event = {
          target: { files: files },
        } as unknown as React.ChangeEvent<HTMLInputElement>
        handleFileUpload(event)
      } else {
        setError('Please upload a CSV file')
      }
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setError(null)
    setResults([])
    setSummary(null)
    setIsLoading(true)

    try {
      console.log('[v0] Starting CSV file upload:', file.name)
      
      let predictions: Array<{ row_number: number; prediction: number; status: string; fraud_probability: number }>
      
      try {
        // Try to send to FastAPI backend
        predictions = await predictFraudCSV(file)
      } catch (backendError) {
        console.warn('[v0] Backend CSV upload failed, using mock predictions:', backendError)
        // Fallback to mock predictions
        predictions = await predictFraudCSVMock(file)
      }

      if (!predictions || predictions.length === 0) {
        throw new Error('No predictions received from backend')
      }

      // Convert predictions to CSVResult format
      const csvResults: CSVResult[] = predictions.map((pred) => ({
        rowNumber: pred.row_number,
        prediction: {
          prediction: pred.prediction,
          status: pred.status,
          fraud_probability: pred.fraud_probability,
          timestamp: new Date().toISOString(),
        },
      }))

      setResults(csvResults)

      const legitimateCount = csvResults.filter((r) => r.prediction.prediction === 0).length
      const fraudulentCount = csvResults.filter((r) => r.prediction.prediction === 1).length
      const highestProbability = Math.max(...csvResults.map((r) => r.prediction.fraud_probability), 0)

      setSummary({
        totalTransactions: csvResults.length,
        legitimateCount,
        fraudulentCount,
        highestFraudProbability: highestProbability,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process CSV file')
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const downloadResults = () => {
    if (results.length === 0) return

    const csvContent = [
      'Row Number,Prediction,Status,Fraud Probability,Risk Level',
      ...results.map((r) => {
        const riskLevel = r.prediction.fraud_probability > 80 ? 'High' : r.prediction.fraud_probability > 50 ? 'Medium' : 'Low'
        return `${r.rowNumber},${r.prediction.prediction},${r.prediction.status},${r.prediction.fraud_probability.toFixed(2)}%,${riskLevel}`
      }),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fraud-detection-results-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">CSV File Format</h3>
        <p className="text-sm text-blue-700 mb-2">Required columns: Time, Amount, V1 to V28</p>
        <p className="text-sm text-blue-700">
          Example: <code className="bg-white px-2 py-1 rounded text-xs">time,amount,v1,v2,...,v28</code>
        </p>
      </div>

      <div
        ref={dropZoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          isDragging ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          disabled={isLoading}
          className="hidden"
          aria-label="Upload CSV file"
        />
        <div className="flex flex-col items-center gap-4">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z M13 3v5a2 2 0 002 2h5" />
          </svg>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            type="button"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-md transition-colors"
          >
            {isLoading ? 'Processing CSV...' : 'Select CSV File'}
          </button>
          <p className={`text-sm transition-colors ${isDragging ? 'text-blue-600 font-semibold' : 'text-gray-600'}`}>
            {isDragging ? 'Drop your CSV file here' : 'or drag and drop your CSV file here'}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <p className="font-semibold mb-1">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm font-medium">Total Analyzed</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{summary.totalTransactions}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm font-medium">Legitimate</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{summary.legitimateCount}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm font-medium">Fraudulent</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{summary.fraudulentCount}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm font-medium">Highest Risk</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">{summary.highestFraudProbability.toFixed(1)}%</p>
          </div>
        </div>
      )}

      {!results.length && !isLoading && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-3">Try our demo with sample data:</p>
          <button
            onClick={async () => {
              try {
                const response = await fetch('/test-transactions.csv')
                const text = await response.text()
                const file = new File([text], 'test-transactions.csv', { type: 'text/csv' })
                const event = {
                  target: { files: [file] },
                } as unknown as React.ChangeEvent<HTMLInputElement>
                await handleFileUpload(event)
              } catch (err) {
                setError('Failed to load demo CSV file')
              }
            }}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-md transition-colors text-sm"
          >
            Load Demo CSV
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Detection Results ({results.length} transactions)</h3>
            <button
              onClick={downloadResults}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md transition-colors text-sm"
            >
              Download Results
            </button>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Row</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Prediction</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Fraud Probability</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.map((result) => {
                  const riskLevel =
                    result.prediction.fraud_probability > 80
                      ? 'High'
                      : result.prediction.fraud_probability > 50
                        ? 'Medium'
                        : 'Low'
                  const riskColor = riskLevel === 'High' ? 'text-red-600' : riskLevel === 'Medium' ? 'text-yellow-600' : 'text-green-600'

                  return (
                    <tr key={result.rowNumber} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">{result.rowNumber}</td>
                      <td className="px-4 py-3 text-sm">
                        {result.error ? (
                          <span className="text-red-600">Error</span>
                        ) : (
                          <span className={result.prediction.prediction === 1 ? 'text-red-600 font-semibold' : 'text-green-600 font-semibold'}>
                            {result.prediction.prediction === 1 ? '🚨 Fraud' : '✓ Legitimate'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {result.error ? (
                          <span className="text-red-600 text-xs">{result.error}</span>
                        ) : (
                          <span className={result.prediction.prediction === 1 ? 'text-red-600' : 'text-green-600'}>
                            {result.prediction.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {result.error ? '-' : `${result.prediction.fraud_probability.toFixed(2)}%`}
                      </td>
                      <td className={`px-4 py-3 text-sm font-semibold ${riskColor}`}>
                        {result.error ? '-' : riskLevel}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
