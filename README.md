# Banking Fraud Detection System - Sub-Saharan Africa

A professional, high-fidelity fraud detection dashboard prototype designed for financial institutions across Sub-Saharan Africa. This system enables real-time transaction analysis, comprehensive performance monitoring, and field-ready mobile interfaces.

## Features

### 🔍 Real-Time Transaction Analysis
- **Manual Transaction Entry Form**: Clean interface to input transaction data with 30 anonymized features (V1-V28)
- **Instant Fraud Classification**: Submit transactions and receive immediate fraud/legitimate predictions
- **Confidence Scoring**: See fraud probability percentages with visual indicators
- **Form Validation**: Comprehensive error checking for all transaction fields

### 📊 Detection Results View
- **Clear Status Display**: Large, prominent fraud/legitimate badges with color coding
- **Fraud Probability**: Detailed probability scores with visual progress indicators
- **Risk Assessment**: Actionable fraud alerts when transactions are flagged
- **Transaction History**: View all submitted transactions and their results

### 📈 Analytics Dashboard
- **Performance Metrics**: 
  - Accuracy: 98.47% - Overall model performance
  - Precision: 96.12% - True positive rate for fraud detection
  - Recall: 92.34% - Ability to catch actual fraud
  - F1-Score: 94.21% - Balanced performance measurement
- **Test Dataset Summary**: Statistics on total transactions and fraud rates
- **System Status**: Real-time indicators for model, API, and data processing status

### 🔴 Real-Time Monitoring Feed
- **Recent Transactions Table**: Live feed showing recent transaction activity
- **Visual Indicators**: 
  - Green badges for legitimate transactions
  - Red badges for fraudulent transactions
  - Yellow badges for transactions needing review
- **Risk Level Display**: Visual risk indicators (●●●, ●●○, ●○○)
- **Sorting & Filtering**: Sort by recency, amount, or risk level; filter by status
- **Mobile-Optimized**: Responsive table design for all screen sizes

### 📱 Mobile-Responsive Design
- **Desktop (1200px+)**: Full sidebar layout with multi-column forms and complete table views
- **Tablet (768px-1199px)**: Collapsible navigation with 2-column forms and stacked analytics
- **Mobile (<768px)**: Single-column layouts with touch-friendly controls and 44px minimum button heights
- **Field-Ready**: Optimized for use on mobile devices in regions like Zambia

## System Architecture

### Frontend Stack
- **Framework**: Next.js 16 with React 19
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS 4 for responsive design
- **Components**: Custom UI components built with accessibility in mind

### Directory Structure
```
project/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── layout.tsx               # Root layout with metadata
│   ├── dashboard/
│   │   └── page.tsx             # Main dashboard page
│   └── globals.css              # Global styles
├── components/
│   └── fraud-detection/
│       ├── TransactionForm.tsx      # Form for transaction entry
│       ├── DetectionResults.tsx     # Results display card
│       ├── AnalyticsDashboard.tsx   # Analytics metrics view
│       └── TransactionFeed.tsx      # Monitoring feed table
├── lib/
│   ├── types.ts                 # TypeScript type definitions
│   ├── mock-data.ts             # Mock data for demo
│   └── api-client.ts            # API integration functions
├── public/                       # Static assets
└── package.json
```

## FastAPI Backend Integration

The dashboard is designed to connect with a FastAPI backend. Once your backend is running, update the API endpoints:

### Configuration
```typescript
// lib/api-client.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
```

### Expected API Endpoints

#### 1. Fraud Prediction Endpoint
```
POST /predict
Content-Type: application/json

Request:
{
  "amount": 100.50,
  "time": "2024-01-15T14:32:45",
  "v1": -0.5, "v2": 1.2, "v3": -0.8, ..., "v28": 0.3
}

Response:
{
  "prediction": 1,
  "status": "Fraudulent",
  "fraud_probability": 94.23
}

or

{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 2.43
}
```

#### 2. Metrics Endpoint
```
GET /metrics
Content-Type: application/json

Response:
{
  "accuracy": 0.9847,
  "precision": 0.9612,
  "recall": 0.9234,
  "f1Score": 0.9421,
  "totalTransactions": 284807,
  "fraudCount": 492,
  "fraudRate": 0.172
}
```

#### 3. Recent Transactions Endpoint
```
GET /recent-transactions
Content-Type: application/json

Response:
[
  {
    "id": "TXN001",
    "timestamp": "2024-01-15 14:32:45",
    "amount": 450.75,
    "status": "Legitimate",
    "riskLevel": "Low",
    "fraudProbability": 2.1
  },
  ...
]
```

## Getting Started

### Installation

1. **Clone or download the project**
```bash
cd /Users/Musweu/Desktop/PROJECTS/fraud-detection-dashboard
```

2. **Install frontend dependencies**
```bash
pnpm install
```

3. **Install backend dependencies**
```bash
venv/bin/pip install -r requirements.txt
```

4. **Configure environment variables**
Create a `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

### Running the System

We have provided convenient bash scripts to manage both the FastAPI backend and Next.js frontend simultaneously:

1. **Make scripts executable (only needed once)**
```bash
chmod +x start.sh stop.sh restart.sh
```

2. **Start the system**
```bash
./start.sh
```
This will start both servers in the background.

3. **Open in browser**
```
http://localhost:3000
```

4. **Stop the system**
```bash
./stop.sh
```

## System Data & Architecture

The application is powered by a live integration between Next.js and FastAPI:
- **Real ML Inference**: All transactions submitted via the UI (or CSV upload) are processed in real-time by a Random Forest Model via FastAPI.
- **SQLite Database Integration**: A `fraud_detection.db` file is dynamically generated. Every analyzed transaction is recorded, allowing the dashboard's **Analytics** and **Monitoring Feed** tabs to fetch and display live, native application history.

## Design Principles

### Banking Aesthetic
- **Color Palette**: Deep blue (#1e3a8a) for trust, professional gray (#6b7280) for neutrality, gold accents for premium feel
- **Typography**: Clear hierarchy with professional sans-serif fonts
- **Spacing**: Generous padding and margins for readability
- **Icons**: Intuitive emoji and SVG icons for quick recognition

### Accessibility
- WCAG 2.1 AA compliant
- Semantic HTML elements
- Focus states for keyboard navigation
- High contrast ratios for readability
- Screen reader friendly labels

### Mobile-First Design
- Optimized for touch interfaces (44px minimum button size)
- Responsive typography that scales appropriately
- Single-column layouts on mobile
- Collapsible sections to reduce scrolling

## Transaction Features Reference

The system accepts 30 anonymized features (V1-V28) derived from PCA transformation of original transaction data:

- **V1-V28**: Anonymized features from dimensionality reduction
- **Amount**: Transaction amount in base currency
- **Time**: Transaction timestamp

All feature values are normalized and scaled for model input.

## Performance Metrics Explanation

### Accuracy (98.47%)
Overall percentage of correct predictions across all transactions. Shows the model's general reliability.

### Precision (96.12%)
Of all transactions predicted as fraudulent, how many were actually fraudulent. Important for minimizing false alarms.

### Recall (92.34%)
Of all actual fraudulent transactions, how many were correctly detected. Important for catching real fraud.

### F1-Score (94.21%)
Harmonic mean of precision and recall, providing a balanced measure of model performance.

## Troubleshooting

### "API is unavailable" error
- Ensure your FastAPI backend is running on port 8000
- Check that `NEXT_PUBLIC_API_URL` environment variable is set correctly
- Verify CORS is enabled on your backend

### Form submission hangs
- Check browser console for errors (F12 → Console)
- Verify all 30 features are filled with numeric values
- Ensure Amount is greater than 0

### Transaction appears but results don't show
- Mock results have a 2-second delay - wait for the loading spinner to complete
- Check network tab in browser DevTools for API response

## Future Enhancements

- **Historical Analytics**: View trends over time
- **Advanced Filtering**: Search and filter transactions by various criteria
- **Export Reports**: Generate PDF reports of detected fraud
- **User Management**: Multi-user support with role-based access
- **Audit Logging**: Complete transaction audit trail
- **Batch Processing**: Upload CSV files for bulk transaction analysis
- **Custom Thresholds**: Configurable fraud probability thresholds
- **Integration APIs**: Allow other systems to query the model

## Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

### Docker
```bash
docker build -t fraud-detection .
docker run -p 3000:3000 fraud-detection
```

### AWS, GCP, Azure
Deploy as a standard Next.js application to your cloud provider.

## Security Considerations

- All transaction data should be encrypted in transit (HTTPS)
- Implement proper authentication and authorization
- Use environment variables for sensitive configuration
- Ensure backend API implements rate limiting
- Enable CORS only for trusted origins
- Implement audit logging for all predictions
- Regular security updates for dependencies

## Support

For technical support or questions:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Verify backend API is running and accessible
4. Check that all required environment variables are set

## License

This is a prototype system designed for demonstration purposes.

## About

Built for Sub-Saharan African financial institutions to provide advanced fraud detection capabilities with a mobile-first, accessible interface suitable for field deployment in regions like Zambia, Nigeria, Kenya, and beyond.
