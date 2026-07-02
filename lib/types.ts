// Transaction feature types for fraud detection
export interface TransactionFeatures {
  amount: number
  time: string
  v1: number
  v2: number
  v3: number
  v4: number
  v5: number
  v6: number
  v7: number
  v8: number
  v9: number
  v10: number
  v11: number
  v12: number
  v13: number
  v14: number
  v15: number
  v16: number
  v17: number
  v18: number
  v19: number
  v20: number
  v21: number
  v22: number
  v23: number
  v24: number
  v25: number
  v26: number
  v27: number
  v28: number
}

export interface FraudPredictionResponse {
  prediction: 0 | 1
  status: 'Legitimate' | 'Fraudulent'
  fraud_probability: number
  timestamp?: string
}

export interface Transaction {
  id: string
  timestamp: string
  amount: number
  status: 'Legitimate' | 'Fraudulent' | 'Review'
  riskLevel: 'Low' | 'Medium' | 'High'
  fraudProbability: number
}

export interface AnalyticsMetrics {
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  totalTransactions: number
  fraudCount: number
  fraudRate: number
}

export interface DashboardContextType {
  selectedTab: 'entry' | 'feed' | 'analytics'
  setSelectedTab: (tab: 'entry' | 'feed' | 'analytics') => void
  lastPrediction: FraudPredictionResponse | null
  setLastPrediction: (prediction: FraudPredictionResponse | null) => void
}
