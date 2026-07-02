# System Architecture Overview

## High-Level Overview

The Banking Fraud Detection System is a client-server application designed for Sub-Saharan African financial institutions. It combines a responsive Next.js frontend with a FastAPI backend ML model.

```
┌─────────────────────────────────────────────┐
│        User Interface (Browser)              │
│  ┌─────────────────────────────────────┐   │
│  │  Landing Page / Navigation          │   │
│  │  ├─ Transaction Entry Form          │   │
│  │  ├─ Detection Results Display       │   │
│  │  ├─ Analytics Dashboard             │   │
│  │  └─ Monitoring Feed (Transactions)  │   │
│  └─────────────────────────────────────┘   │
│              (React 19 Components)           │
└────────────────────┬────────────────────────┘
                     │ (HTTP/HTTPS)
        ┌────────────▼─────────────┐
        │   API Gateway / Network  │
        │   - CORS Handling        │
        │   - Error Handling       │
        │   - Rate Limiting        │
        └────────────┬─────────────┘
                     │
        ┌────────────▼──────────────────┐
        │    FastAPI Backend Server     │
        │  ┌──────────────────────┐    │
        │  │  ML Model             │    │
        │  │  - Load pretrained    │    │
        │  │  - Process features   │    │
        │  │  - Generate scores    │    │
        │  └──────────────────────┘    │
        │  ┌──────────────────────┐    │
        │  │  Database            │    │
        │  │  - Recent trans.      │    │
        │  │  - Historical data    │    │
        │  │  - Audit logs        │    │
        │  └──────────────────────┘    │
        └──────────────────────────────┘
```

## Frontend Architecture

### Technology Stack
- **Framework**: Next.js 16 (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: React Hooks (useState, useContext)
- **API Client**: Native Fetch API

### Component Hierarchy

```
Layout
├── RootLayout
│   └── DashboardPage
│       ├── Header
│       │   └── System Status Indicator
│       ├── Navigation Tabs
│       │   ├── Transaction Entry Tab
│       │   ├── Monitoring Feed Tab
│       │   └── Analytics Tab
│       ├── MainContent
│       │   ├── TransactionForm (with 30 features)
│       │   ├── DetectionResults
│       │   ├── TransactionFeed
│       │   └── AnalyticsDashboard
│       └── Footer
│           ├── About Section
│           ├── Security Info
│           └── Support Info
└── HomePage
    ├── Hero Section
    ├── Features List
    └── CTA Button
```

### Data Flow

#### 1. Transaction Entry Flow
```
User Input (Form Fields)
    ↓
Form Validation
    ↓
Create Feature Vector
    ↓
API Call: POST /predict
    ↓
Parse Response
    ↓
Update Detection Results Component
    ↓
Display Results to User
```

#### 2. Monitoring Feed Flow
```
Component Mount
    ↓
Fetch Recent Transactions: GET /recent-transactions
    ↓
Store in Component State
    ↓
Apply Filters/Sorting
    ↓
Render Transaction Table
    ↓
User Interaction (sort/filter)
    ↓
Re-render with Updated Data
```

#### 3. Analytics Flow
```
Component Mount
    ↓
Fetch Metrics: GET /metrics
    ↓
Store in Component State
    ↓
Calculate Display Values
    ↓
Render Cards & Charts
    ↓
Display Performance Indicators
```

### State Management Pattern

**Component-Level State:**
- Form inputs: `useState` for each field
- Tab selection: `useState` for active tab
- Loading states: `useState` for API calls
- Results: `useState` for prediction results

**Global State (Optional Future):**
- User authentication
- Shared API configuration
- Error notifications

### API Integration Layer

**File**: `lib/api-client.ts`

```typescript
// Production API calls
export async function predictFraud(features: TransactionFeatures)
export async function getMetrics(): Promise<AnalyticsMetrics>
export async function getRecentTransactions(): Promise<Transaction[]>

// Mock implementations for development
export async function predictFraudMock(features: TransactionFeatures)
```

**Error Handling:**
- Try-catch blocks for all async operations
- User-friendly error messages
- Console logging for debugging
- Fallback to mock data if available

### Responsive Design Strategy

**Breakpoints:**
```css
Mobile: < 768px (max-width: 767px)
Tablet: 768px - 1199px
Desktop: >= 1200px
```

**Layout Adaptations:**
- Mobile: Single column, stacked cards, collapsed forms
- Tablet: 2-column grids, collapsible sections
- Desktop: 3+ columns, full feature display

## Backend Architecture (FastAPI)

### Expected API Specification

#### Request Format
```python
class TransactionRequest(BaseModel):
    amount: float              # Transaction amount
    time: str                  # ISO 8601 timestamp
    v1-v28: float             # 28 anonymized features
```

#### Response Format
```python
class PredictionResponse(BaseModel):
    prediction: 0 | 1         # Binary classification
    status: str               # "Legitimate" or "Fraudulent"
    fraud_probability: float  # Percentage (0-100)
```

### Machine Learning Pipeline

```
Raw Transaction Features
    ↓
Feature Engineering (if needed)
    ↓
Normalization/Scaling
    ↓
PCA Transformation (to V1-V28)
    ↓
Load Pretrained Model
    ↓
Model Inference
    ↓
Generate Probability Scores
    ↓
Format Response
    ↓
Return to Frontend
```

### Database Schema (Example)

```sql
-- Transactions table
CREATE TABLE transactions (
    id VARCHAR(20) PRIMARY KEY,
    timestamp DATETIME NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    customer_id VARCHAR(50),
    merchant_id VARCHAR(50),
    transaction_type VARCHAR(50),
    prediction INT,
    fraud_probability FLOAT,
    status VARCHAR(20),
    risk_level VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Audit logs table
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id VARCHAR(20),
    prediction_made_at DATETIME,
    user_id VARCHAR(50),
    action VARCHAR(100),
    details JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id)
);

-- Model metrics table
CREATE TABLE model_metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    metric_date DATE,
    accuracy FLOAT,
    precision FLOAT,
    recall FLOAT,
    f1_score FLOAT,
    total_transactions INT,
    fraud_count INT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Data Flow Architecture

### End-to-End Transaction Analysis

```
1. User submits transaction form
   └─ Frontend validates input
   
2. Frontend sends feature vector to backend
   └─ POST /predict with 30 features
   
3. Backend processes request
   └─ Load ML model
   └─ Normalize features
   └─ Run inference
   └─ Calculate probability
   
4. Backend returns prediction
   └─ JSON with prediction, status, probability
   
5. Frontend updates UI
   └─ Show results card
   └─ Display fraud probability
   └─ Show status badge (green/red)
   
6. Transaction logged to database
   └─ Stored for audit trail
   └─ Used for monitoring feed
```

## Security Architecture

### Data Protection
- **In Transit**: HTTPS encryption
- **At Rest**: Database encryption (TLS)
- **Authentication**: JWT tokens or API keys
- **Authorization**: Role-based access control (RBAC)

### Privacy Measures
- **PCA Transformation**: Features are anonymized via PCA
- **No PII Storage**: Transaction IDs instead of customer names
- **Audit Logging**: All predictions logged for compliance
- **GDPR Compliance**: Data retention policies implemented

### Input Validation
```
Client-Side:
├─ Form validation (TypeScript)
├─ Type checking
├─ Range validation

Server-Side:
├─ Pydantic validation
├─ Type enforcement
├─ Range checking
├─ Sanitization
```

## Performance Architecture

### Frontend Optimization
- **Code Splitting**: Route-based chunk splitting
- **Lazy Loading**: Dynamic imports for components
- **Caching**: Browser cache for static assets
- **Compression**: Gzip/Brotli compression
- **CDN**: Static asset delivery via CDN

### Backend Optimization
- **Model Caching**: Keep model in memory
- **Batch Processing**: Process multiple requests
- **Connection Pooling**: Reuse database connections
- **Async Operations**: Non-blocking I/O
- **Request Queuing**: Handle traffic spikes

### Monitoring & Metrics
```
Frontend Metrics:
├─ Page Load Time
├─ Time to Interactive (TTI)
├─ Largest Contentful Paint (LCP)
├─ Cumulative Layout Shift (CLS)

Backend Metrics:
├─ Request latency
├─ Model inference time
├─ Database query time
├─ Error rates
├─ Throughput (requests/second)
```

## Deployment Architecture

### Development
```
Local Machine
├─ Next.js Dev Server (port 3000)
├─ FastAPI Dev Server (port 8000)
├─ Mock data for testing
└─ Hot reload enabled
```

### Staging
```
Cloud Environment
├─ Next.js on Vercel
├─ FastAPI on Cloud Run/EC2
├─ Development database
└─ Staging API keys
```

### Production
```
Cloud Environment
├─ Next.js CDN on Vercel (Global)
├─ FastAPI on Kubernetes/Load Balancer
├─ Production database (replicated, backed up)
├─ API Gateway with rate limiting
├─ Monitoring & logging
└─ Production API keys & secrets
```

## Integration Points

### Frontend ↔ Backend Communication

**HTTP Methods:**
- `POST /predict` - Submit transaction for analysis
- `GET /metrics` - Fetch system performance metrics
- `GET /recent-transactions` - Fetch monitoring feed data

**Error Handling:**
```
200 OK ────→ Display results
400 Bad Request ────→ Show form error
401 Unauthorized ────→ Redirect to login
422 Validation Error ────→ Show field errors
500 Server Error ────→ Show error message
```

## Extensibility Points

### Easy to Add:
1. **New Metrics**: Add to AnalyticsDashboard
2. **Additional Features**: Extend TransactionFeatures type
3. **New API Endpoints**: Add to api-client.ts
4. **Custom Visualizations**: Use Recharts components
5. **Authentication**: Add auth context provider

### Planned Enhancements:
1. User authentication & authorization
2. Transaction history search
3. Batch CSV upload
4. Custom fraud thresholds
5. Advanced analytics & charts
6. Alert notifications
7. Multi-language support
8. Dark mode

## Compliance & Standards

### Accessibility (WCAG 2.1 AA)
- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ High contrast ratios
- ✅ Semantic HTML
- ✅ Focus states

### Financial Standards
- ✅ PCI DSS compliance (with proper backend setup)
- ✅ GDPR compliance
- ✅ Audit logging
- ✅ Transaction reporting

### Performance Standards
- ✅ Core Web Vitals optimized
- ✅ Mobile-friendly design
- ✅ Sub-3 second load time
- ✅ Accessible offline (with service worker)

## Summary

This architecture provides:
- **Scalability**: Handle multiple concurrent users
- **Reliability**: Fallback mechanisms and error handling
- **Security**: Encryption, validation, and logging
- **Maintainability**: Clean separation of concerns
- **Extensibility**: Easy to add features
- **Performance**: Optimized for speed and responsiveness

The system is specifically designed for Sub-Saharan Africa with:
- Mobile-first design for field use
- Lightweight transfers for variable networks
- Clear, actionable UI for diverse users
- Resilience for connection instability
