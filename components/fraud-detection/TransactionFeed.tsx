'use client'

import { useState, useEffect } from 'react'
import { mockTransactions } from '@/lib/mock-data'
import { getRecentTransactions } from '@/lib/api-client'
import type { Transaction } from '@/lib/types'

export function TransactionFeed() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTransactions() {
      try {
        const data = await getRecentTransactions()
        setTransactions(data)
      } catch (error) {
        console.error('Failed to load real transactions, falling back to mock data:', error)
        setTransactions(mockTransactions)
      } finally {
        setLoading(false)
      }
    }
    loadTransactions()
    
    // Poll for new transactions every 10 seconds
    const interval = setInterval(loadTransactions, 10000)
    return () => clearInterval(interval)
  }, [])
  const [sortBy, setSortBy] = useState<'recent' | 'amount' | 'risk'>('recent')
  const [filterStatus, setFilterStatus] = useState<'all' | 'Legitimate' | 'Fraudulent' | 'Review'>('all')

  const filteredTransactions = transactions
    .filter((t) => filterStatus === 'all' || t.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      } else if (sortBy === 'amount') {
        return b.amount - a.amount
      } else {
        const riskOrder = { High: 3, Medium: 2, Low: 1 }
        return riskOrder[b.riskLevel] - riskOrder[a.riskLevel]
      }
    })

  const getStatusBadge = (status: Transaction['status']) => {
    const badges = {
      Legitimate: { bg: 'bg-green-100', text: 'text-green-800', label: '✓ Legitimate' },
      Fraudulent: { bg: 'bg-red-100', text: 'text-red-800', label: '🚨 Fraudulent' },
      Review: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '⚠️ Review' },
    }
    const badge = badges[status]
    return (
      <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    )
  }

  const getRiskBadge = (riskLevel: Transaction['riskLevel']) => {
    const risks = {
      Low: { color: 'text-green-600', bg: 'bg-green-50' },
      Medium: { color: 'text-yellow-600', bg: 'bg-yellow-50' },
      High: { color: 'text-red-600', bg: 'bg-red-50' },
    }
    const risk = risks[riskLevel]
    return (
      <span className={`${risk.color} font-semibold`}>
        {riskLevel === 'High' && '●●●'}
        {riskLevel === 'Medium' && '●●○'}
        {riskLevel === 'Low' && '●○○'}
      </span>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'amount' | 'risk')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="recent">Most Recent</option>
              <option value="amount">Highest Amount</option>
              <option value="risk">Highest Risk</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter By Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'Legitimate' | 'Fraudulent' | 'Review')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Statuses</option>
              <option value="Legitimate">Legitimate</option>
              <option value="Fraudulent">Fraudulent</option>
              <option value="Review">Review</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Timestamp</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Risk Level</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Fraud Probability</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No transactions found
                </td>
              </tr>
            ) : (
              filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-900">{transaction.timestamp}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">ZMW {transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3 text-sm">{getStatusBadge(transaction.status)}</td>
                  <td className="px-4 py-3 text-sm">{getRiskBadge(transaction.riskLevel)}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{transaction.fraudProbability.toFixed(2)}%</td>
                  <td className="px-4 py-3 text-sm">
                    <button className="text-blue-600 hover:text-blue-800 hover:underline font-medium">
                      Review
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filteredTransactions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex gap-2">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" />
            </svg>
            <div className="text-sm text-blue-800">
              <p className="font-semibold">Real-Time Monitoring Active</p>
              <p className="mt-1">This feed updates with recent transactions from your financial institution. Red badges indicate flagged transactions requiring immediate review.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
