# FastAPI Backend Integration Guide

This guide explains how to connect the fraud detection dashboard to your FastAPI backend.

## Quick Start

### Step 1: Ensure FastAPI Backend is Running

Your FastAPI backend should be running on port 8000:
```bash
# In your FastAPI project directory
python -m uvicorn main:app --reload --port 8000
```

Verify it's running:
```bash
curl http://127.0.0.1:8000/docs
```

### Step 2: Update Frontend Configuration

Edit `.env.local` in the project root:
```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

For production:
```bash
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

### Step 3: Update TransactionForm.tsx

Replace mock predictions with real API calls:

**Before (Mock):**
```typescript
const result = await predictFraudMock(formData as TransactionFeatures)
```

**After (Real API):**
```typescript
const result = await predictFraud(formData as TransactionFeatures)
```

Location: `components/fraud-detection/TransactionForm.tsx`, line ~76

### Step 4: Test the Connection

1. Start both services:
   ```bash
   # Terminal 1 - FastAPI
   python -m uvicorn main:app --reload --port 8000
   
   # Terminal 2 - Next.js Frontend
   cd /vercel/share/v0-project
   pnpm dev
   ```

2. Open http://localhost:3000/dashboard

3. Fill in a transaction and click "Analyze Transaction"

4. You should see results from your backend within a few seconds

## API Contract Details

### 1. Transaction Prediction Endpoint

**Path:** `POST /predict`

**Request Headers:**
```
Content-Type: application/json
```

**Request Body (Validation):**
```typescript
{
  amount: number (> 0),
  time: string (ISO 8601 format),
  v1-v28: number (floats, can be negative)
}
```

**Example Request:**
```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 250.50,
    "time": "2024-01-15T14:32:45",
    "v1": -0.5, "v2": 1.2, "v3": -0.8, "v4": 0.3, "v5": -1.1,
    "v6": 0.7, "v7": -0.2, "v8": 0.9, "v9": -0.4, "v10": 0.6,
    "v11": -0.3, "v12": 1.0, "v13": -0.7, "v14": 0.4, "v15": -0.9,
    "v16": 0.8, "v17": -0.5, "v18": 0.2, "v19": -1.2, "v20": 0.5,
    "v21": -0.6, "v22": 0.9, "v23": -0.1, "v24": 1.1, "v25": -0.8,
    "v26": 0.3, "v27": -0.4, "v28": 0.7
  }'
```

**Response (Success):**
```json
{
  "prediction": 1,
  "status": "Fraudulent",
  "fraud_probability": 94.23
}
```

or

```json
{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 2.43
}
```

**Response Status Codes:**
- `200 OK`: Prediction successful
- `400 Bad Request`: Invalid input data (missing fields, wrong types, out of range)
- `422 Unprocessable Entity`: Validation error (use FastAPI's response format)
- `500 Internal Server Error`: Backend processing error

**Example FastAPI Route:**
```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Literal

app = FastAPI()

class TransactionRequest(BaseModel):
    amount: float
    time: str
    v1: float
    v2: float
    v3: float
    v4: float
    v5: float
    v6: float
    v7: float
    v8: float
    v9: float
    v10: float
    v11: float
    v12: float
    v13: float
    v14: float
    v15: float
    v16: float
    v17: float
    v18: float
    v19: float
    v20: float
    v21: float
    v22: float
    v23: float
    v24: float
    v25: float
    v26: float
    v27: float
    v28: float

class PredictionResponse(BaseModel):
    prediction: Literal[0, 1]
    status: Literal["Legitimate", "Fraudulent"]
    fraud_probability: float

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: TransactionRequest):
    try:
        # Your ML model prediction logic here
        prediction = model.predict([[
            request.v1, request.v2, request.v3, request.v4, request.v5,
            request.v6, request.v7, request.v8, request.v9, request.v10,
            request.v11, request.v12, request.v13, request.v14, request.v15,
            request.v16, request.v17, request.v18, request.v19, request.v20,
            request.v21, request.v22, request.v23, request.v24, request.v25,
            request.v26, request.v27, request.v28
        ]])
        
        probability = model.predict_proba([[...]])[0]
        
        return PredictionResponse(
            prediction=int(prediction[0]),
            status="Fraudulent" if prediction[0] == 1 else "Legitimate",
            fraud_probability=float(probability[1] * 100)  # Convert to percentage
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### 2. System Metrics Endpoint

**Path:** `GET /metrics`

**Response Format:**
```json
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

**Example FastAPI Route:**
```python
class MetricsResponse(BaseModel):
    accuracy: float
    precision: float
    recall: float
    f1Score: float
    totalTransactions: int
    fraudCount: int
    fraudRate: float

@app.get("/metrics", response_model=MetricsResponse)
async def get_metrics():
    # Calculate or retrieve metrics from your model evaluation
    return MetricsResponse(
        accuracy=0.9847,
        precision=0.9612,
        recall=0.9234,
        f1Score=0.9421,
        totalTransactions=284807,
        fraudCount=492,
        fraudRate=0.172
    )
```

### 3. Recent Transactions Endpoint

**Path:** `GET /recent-transactions`

**Response Format:**
```json
[
  {
    "id": "TXN001",
    "timestamp": "2024-01-15 14:32:45",
    "amount": 450.75,
    "status": "Legitimate",
    "riskLevel": "Low",
    "fraudProbability": 2.1
  },
  {
    "id": "TXN002",
    "timestamp": "2024-01-15 14:28:12",
    "amount": 2890.00,
    "status": "Fraudulent",
    "riskLevel": "High",
    "fraudProbability": 94.8
  }
]
```

**Example FastAPI Route:**
```python
from typing import Literal

class TransactionResponse(BaseModel):
    id: str
    timestamp: str
    amount: float
    status: Literal["Legitimate", "Fraudulent", "Review"]
    riskLevel: Literal["Low", "Medium", "High"]
    fraudProbability: float

@app.get("/recent-transactions", response_model=list[TransactionResponse])
async def get_recent_transactions(limit: int = 10):
    # Query your database for recent transactions
    transactions = db.query(Transaction).order_by(
        Transaction.timestamp.desc()
    ).limit(limit).all()
    
    return [
        TransactionResponse(
            id=t.id,
            timestamp=t.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            amount=t.amount,
            status=t.status,
            riskLevel=t.risk_level,
            fraudProbability=t.fraud_probability
        )
        for t in transactions
    ]
```

## CORS Configuration

Your FastAPI backend must allow requests from the frontend. Add CORS middleware:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Error Handling

The frontend expects proper HTTP status codes and error messages:

### 400 Bad Request
When validation fails (missing required fields, invalid types):
```json
{
  "detail": "Invalid amount value"
}
```

### 422 Unprocessable Entity
When FastAPI validation fails:
```json
{
  "detail": [
    {
      "loc": ["body", "v1"],
      "msg": "value is not a valid number",
      "type": "type_error.number"
    }
  ]
}
```

### 500 Internal Server Error
When prediction fails:
```json
{
  "detail": "Error processing transaction"
}
```

## Testing with curl

### Test Prediction Endpoint
```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100.0,
    "time": "2024-01-15T14:32:45",
    "v1": 0, "v2": 0, "v3": 0, "v4": 0, "v5": 0,
    "v6": 0, "v7": 0, "v8": 0, "v9": 0, "v10": 0,
    "v11": 0, "v12": 0, "v13": 0, "v14": 0, "v15": 0,
    "v16": 0, "v17": 0, "v18": 0, "v19": 0, "v20": 0,
    "v21": 0, "v22": 0, "v23": 0, "v24": 0, "v25": 0,
    "v26": 0, "v27": 0, "v28": 0
  }'
```

### Test Metrics Endpoint
```bash
curl http://127.0.0.1:8000/metrics
```

### Test Recent Transactions Endpoint
```bash
curl http://127.0.0.1:8000/recent-transactions
```

## Troubleshooting

### "CORS error" or "Network error"
- Ensure CORS middleware is configured in FastAPI
- Check that `NEXT_PUBLIC_API_URL` matches your backend URL
- Verify backend is running: `curl http://127.0.0.1:8000/docs`

### "Invalid input" errors
- Check that all 30 features (v1-v28) are included in the request
- Ensure amount is a positive number
- Verify time format is ISO 8601: "YYYY-MM-DDTHH:MM:SS"

### "Cannot read property 'status'" 
- Your backend response doesn't match the expected format
- Ensure response has `prediction`, `status`, and `fraud_probability` fields
- Status must be exactly "Legitimate" or "Fraudulent"

### Slow predictions
- Check network latency between frontend and backend
- Profile your ML model for performance bottlenecks
- Consider caching predictions for identical feature vectors

## Production Deployment

When deploying to production:

1. **Use HTTPS**: Update `NEXT_PUBLIC_API_URL` to use `https://`
2. **Enable CORS properly**: Use specific domain instead of "*"
3. **Add rate limiting**: Prevent abuse with request throttling
4. **Implement authentication**: Add API keys or JWT tokens
5. **Set up monitoring**: Log all predictions for audit trail
6. **Use environment variables**: Store API URLs as env vars
7. **Add request timeouts**: Prevent hanging requests
8. **Enable caching**: Cache metrics and recent transactions

Example production deployment with authentication:

```python
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer

security = HTTPBearer()

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: TransactionRequest, credentials = Depends(security)):
    # Verify API key or JWT token
    if not verify_token(credentials.credentials):
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    # Process prediction...
```

## Next Steps

1. ✅ Implement the three required endpoints
2. ✅ Configure CORS in FastAPI
3. ✅ Update `NEXT_PUBLIC_API_URL` in `.env.local`
4. ✅ Switch from mock to real predictions
5. ✅ Test the complete flow end-to-end
6. ✅ Deploy both frontend and backend

For detailed FastAPI documentation, visit: https://fastapi.tiangolo.com/
