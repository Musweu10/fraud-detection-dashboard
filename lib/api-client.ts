import type { TransactionFeatures, FraudPredictionResponse, AnalyticsMetrics, Transaction } from './types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

export async function predictFraud(features: TransactionFeatures): Promise<FraudPredictionResponse> {
  try {
    console.log('[v0] Attempting to connect to FastAPI backend at:', API_BASE_URL)
    
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(features),
      signal: AbortSignal.timeout(5000), // 5 second timeout
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('[v0] Successfully received prediction from FastAPI backend')
    
    return {
      prediction: data.prediction,
      status: data.status,
      fraud_probability: data.fraud_probability,
      timestamp: new Date().toISOString(),
    }
  } catch (error) {
    console.error('[v0] Backend unavailable, using mock prediction:', error)
    console.log('[v0] Make sure your FastAPI server is running at:', API_BASE_URL)
    
    // Fallback to mock data if backend is unavailable
    return await predictFraudMock(features)
  }
}

export async function getMetrics(): Promise<AnalyticsMetrics> {
  try {
    const response = await fetch(`${API_BASE_URL}/metrics`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Failed to fetch metrics:', error)
    throw error
  }
}

export async function getRecentTransactions(): Promise<Transaction[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/recent-transactions`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Failed to fetch recent transactions:', error)
    throw error
  }
}

export async function predictFraudCSV(file: File): Promise<Array<{ row_number: number; prediction: number; status: string; fraud_probability: number }>> {
  try {
    console.log('[v0] Uploading CSV file to FastAPI backend:', file.name)
    
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch(`${API_BASE_URL}/predict-csv`, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(30000), // 30 second timeout for file upload
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `API error: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('[v0] CSV predictions received from FastAPI backend:', data)
    
    return data.predictions || []
  } catch (error) {
    console.error('[v0] CSV upload failed:', error)
    throw error
  }
}

// Mock implementations for development/testing without backend
export async function predictFraudMock(features: TransactionFeatures): Promise<FraudPredictionResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const isFraudulent = Math.random() > 0.95
      resolve({
        prediction: isFraudulent ? 1 : 0,
        status: isFraudulent ? 'Fraudulent' : 'Legitimate',
        fraud_probability: isFraudulent ? Math.random() * 30 + 70 : Math.random() * 10,
        timestamp: new Date().toISOString(),
      })
    }, 2000)
  })
}

export async function predictFraudCSVMock(file: File): Promise<Array<{ row_number: number; prediction: number; status: string; fraud_probability: number }>> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Generate mock results for 5 rows
      const results = Array.from({ length: 5 }, (_, i) => ({
        row_number: i + 1,
        prediction: Math.random() > 0.95 ? 1 : 0,
        status: Math.random() > 0.95 ? 'Fraudulent' : 'Legitimate',
        fraud_probability: Math.random() > 0.95 ? Math.random() * 30 + 70 : Math.random() * 10,
      }))
      resolve(results)
    }, 2000)
  })
}
