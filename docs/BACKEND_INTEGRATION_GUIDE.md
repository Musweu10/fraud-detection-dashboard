# FastAPI Backend Integration Guide

## Overview

The "Analyze Transaction" button is now fully connected to your FastAPI backend. The system automatically tries to connect to your backend and gracefully falls back to mock predictions if the backend is unavailable.

## Configuration

### Backend URL

The system looks for your FastAPI backend at:
```
http://127.0.0.1:8000
```

To use a different URL, set the environment variable:
```bash
NEXT_PUBLIC_API_URL=http://your-backend-url
```

### Environment Variable Setup

In your `.env.local` file:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Or for production:
```
NEXT_PUBLIC_API_URL=https://your-production-api.com
```

## How It Works

### 1. User Submits Form

When the user clicks "Analyze Transaction":
- All form values (Time, Amount, V1-V28) are validated
- Form data is converted to JSON
- Loading spinner displays

### 2. Request Sent to Backend

```http
POST http://127.0.0.1:8000/predict
Content-Type: application/json

{
  "time": "2026-07-01T10:30:00",
  "amount": 150.25,
  "v1": 0.15,
  "v2": 0.11,
  ...
  "v28": 0.38
}
```

### 3. Backend Response

The backend must return:

```json
{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 2.43
}
```

Or for fraudulent:

```json
{
  "prediction": 1,
  "status": "Fraudulent",
  "fraud_probability": 98.76
}
```

### 4. Results Displayed

- **Detection Results** card updates with:
  - Fraud/Legitimate status with color coding (green/red)
  - Fraud probability percentage
  - Risk level indicator
- **Loading spinner** disappears
- Form resets for next transaction

## Error Handling

### Backend Unavailable
- Console logs: `[v0] Backend unavailable, using mock prediction`
- System automatically uses mock predictions
- User sees results with mock data
- No error message shown to user

### Backend Error
- Console logs: `[v0] Backend unavailable, using mock prediction: [error]`
- Specific error message logged to console
- Mock predictions used as fallback
- User continues working seamlessly

### Network Timeout
- 5-second timeout on API requests
- If exceeded, falls back to mock predictions
- Console logs timeout details

## Testing Locally

### Option 1: With FastAPI Backend Running

1. Start your FastAPI backend:
   ```bash
   python app.py
   ```

2. Start the Next.js app:
   ```bash
   cd /vercel/share/v0-project && pnpm dev
   ```

3. Go to http://localhost:3000/dashboard

4. Fill in Transaction Entry form with:
   - Amount: 150.25
   - Time: Current time
   - V1-V28: Any numeric values

5. Click "Analyze Transaction"

6. Check console (F12 → Console):
   ```
   [v0] Attempting to connect to FastAPI backend at: http://127.0.0.1:8000
   [v0] Successfully received prediction from FastAPI backend
   ```

7. Results display with backend predictions

### Option 2: Testing Fallback (No Backend)

1. Start the Next.js app without backend:
   ```bash
   cd /vercel/share/v0-project && pnpm dev
   ```

2. Go to http://localhost:3000/dashboard

3. Fill in the form and click "Analyze Transaction"

4. Check console:
   ```
   [v0] Attempting to connect to FastAPI backend at: http://127.0.0.1:8000
   [v0] Backend unavailable, using mock prediction: Failed to fetch
   ```

5. Results display with mock predictions

## FastAPI Backend Example

Here's a minimal FastAPI backend to test with:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TransactionInput(BaseModel):
    time: str
    amount: float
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
    prediction: int
    status: str
    fraud_probability: float

@app.post("/predict")
async def predict(transaction: TransactionInput) -> PredictionResponse:
    # Your fraud detection model here
    # This is a simple example
    
    # Example: Use amount as simple fraud indicator
    fraud_probability = min(100, max(0, (transaction.amount / 1000) * 100))
    is_fraudulent = fraud_probability > 50
    
    return PredictionResponse(
        prediction=1 if is_fraudulent else 0,
        status="Fraudulent" if is_fraudulent else "Legitimate",
        fraud_probability=fraud_probability
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
```

## Console Logging

The system provides detailed console logs for debugging:

### Successful Connection
```
[v0] Attempting to connect to FastAPI backend at: http://127.0.0.1:8000
[v0] Successfully received prediction from FastAPI backend
```

### Connection Failure
```
[v0] Attempting to connect to FastAPI backend at: http://127.0.0.1:8000
[v0] Backend unavailable, using mock prediction: Failed to fetch
[v0] Make sure your FastAPI server is running at: http://127.0.0.1:8000
```

### Transaction Analysis Error
```
[v0] Transaction analysis error: [specific error details]
```

## CSV Batch Upload Integration

The CSV batch upload feature also uses the same backend connection:

1. Upload CSV file via "Batch Upload" tab
2. Each row is sent to the same `/predict` endpoint
3. Results are collected and displayed
4. Automatic fallback to mock predictions if backend unavailable

See `CSV_UPLOAD_GUIDE.md` for details.

## Troubleshooting

### "Analyze Transaction" button shows errors

1. **Check console logs** (F12 → Console):
   - Look for `[v0]` prefixed messages
   - Check for actual error details

2. **Verify backend is running**:
   ```bash
   curl http://127.0.0.1:8000/predict
   ```
   Should return error (expected, needs POST data)

3. **Check CORS settings** on your FastAPI backend:
   ```python
   from fastapi.middleware.cors import CORSMiddleware
   
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["*"],
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

4. **Verify request format**:
   - All 28 features (V1-V28) must be numbers
   - Amount must be > 0
   - Time must be ISO 8601 format

### Results not updating

1. Check that Detection Results card is visible
2. Verify form has no validation errors
3. Check console for error messages
4. Ensure all 30 required fields are filled

### Mock predictions when backend is available

1. Check backend is actually running at http://127.0.0.1:8000
2. Verify `/predict` endpoint exists
3. Test endpoint with curl:
   ```bash
   curl -X POST http://127.0.0.1:8000/predict \
     -H "Content-Type: application/json" \
     -d '{"time":"2026-07-01T10:30:00","amount":150.25,"v1":0.1,...,"v28":0.3}'
   ```
4. Check backend response format matches expected schema

## Next Steps

1. Set up your FastAPI backend with `/predict` endpoint
2. Test locally with `pnpm dev`
3. Deploy both frontend and backend
4. Update `NEXT_PUBLIC_API_URL` for production
5. Monitor console logs for any issues

## Related Files

- `components/fraud-detection/TransactionForm.tsx` - Form submission logic
- `lib/api-client.ts` - API request handling with fallback
- `components/fraud-detection/DetectionResults.tsx` - Results display
- `lib/types.ts` - Type definitions
