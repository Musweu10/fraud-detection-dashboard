# CSV Backend Setup Guide

## FastAPI Backend Endpoint

Your FastAPI backend must implement the `/predict-csv` endpoint.

### Endpoint Specification

**URL**: `POST /predict-csv`  
**Content-Type**: `multipart/form-data`  
**Port**: `8000`

### Python FastAPI Implementation Example

```python
from fastapi import FastAPI, UploadFile, File
import csv
from io import StringIO

app = FastAPI()

@app.post("/predict-csv")
async def predict_csv(file: UploadFile = File(...)):
    """
    Process CSV file and return predictions for each row.
    
    Expected CSV columns:
    - time: ISO 8601 timestamp
    - amount: float
    - v1-v28: 28 float features
    """
    try:
        # Read CSV file
        contents = await file.read()
        text = contents.decode('utf-8')
        
        # Parse CSV
        reader = csv.DictReader(StringIO(text))
        predictions = []
        
        for row_num, row in enumerate(reader, start=1):
            # Extract features
            transaction = {
                "time": row.get("time"),
                "amount": float(row.get("amount", 0)),
            }
            
            for i in range(1, 29):
                key = f"v{i}"
                transaction[key] = float(row.get(key, 0))
            
            # Your prediction logic here
            prediction = 0 if random() > 0.95 else 1
            fraud_prob = random() * 100
            
            predictions.append({
                "row_number": row_num,
                "prediction": prediction,
                "status": "Fraudulent" if prediction == 1 else "Legitimate",
                "fraud_probability": fraud_prob
            })
        
        return {"predictions": predictions}
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
```

### Request Format

The frontend sends:
```
POST /predict-csv HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="file"; filename="transactions.csv"
Content-Type: text/csv

time,amount,v1,v2,v3,...,v28
2026-07-01T10:30:00,150.25,0.15,0.11,0.25,...,0.38
2026-07-01T11:15:00,-1.5,0.21,-0.15,0.33,...,0.34
```

### Response Format

Backend must return:
```json
{
  "predictions": [
    {
      "row_number": 1,
      "prediction": 0,
      "status": "Legitimate",
      "fraud_probability": 15.2
    },
    {
      "row_number": 2,
      "prediction": 1,
      "status": "Fraudulent",
      "fraud_probability": 92.7
    }
  ]
}
```

### Error Handling

If error occurs, return:
```json
{
  "detail": "Error message here"
}
```

## Frontend Configuration

### Environment Variables

In `.env.local` or `.env`:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

### Testing the Integration

1. **Start the backend**:
   ```bash
   python your_app.py  # Must run on port 8000
   ```

2. **Start the frontend**:
   ```bash
   cd /vercel/share/v0-project && pnpm dev
   ```

3. **Upload CSV**:
   - Navigate to http://localhost:3000/dashboard
   - Click "Batch Upload" tab
   - Click "Load Demo CSV" to test
   - Results display with real backend predictions

## CSV File Format Requirements

### Required Columns
- **time**: ISO 8601 timestamp (e.g., "2026-07-01T10:30:00")
- **amount**: Float number (can be negative)
- **v1-v28**: 28 float columns (PCA-transformed features)

### Total Columns: 30

### Valid Example
```csv
time,amount,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19,v20,v21,v22,v23,v24,v25,v26,v27,v28
2026-07-01T10:30:00,150.25,0.15,0.11,0.25,-0.12,0.08,0.19,-0.05,0.13,0.22,-0.08,0.10,0.16,0.05,-0.03,0.18,0.12,0.20,0.14,0.09,-0.02,0.17,0.21,0.11,0.06,0.15,0.19,0.13,0.38
2026-07-01T11:15:00,-1.5,0.21,-0.15,0.33,0.18,0.05,-0.10,0.28,0.12,0.35,0.09,-0.04,0.22,0.31,0.07,0.14,0.26,0.08,0.19,0.24,0.13,0.06,0.20,0.25,0.16,0.10,0.23,0.27,0.34
```

## Debugging

### Frontend Console Logs

Open browser DevTools (F12) and check Console for:
```
[v0] Uploading CSV file to FastAPI backend: filename.csv
[v0] CSV predictions received from FastAPI backend: [...]
```

### Backend Logs

Your FastAPI app should log file receipt:
```
POST /predict-csv - Processing 5 rows
POST /predict-csv - Returning 5 predictions
```

## Troubleshooting

### "CSV upload failed" Error

1. Check backend is running: `curl http://127.0.0.1:8000/docs`
2. Check console logs for specific error
3. Verify endpoint is `/predict-csv` (not `/predict`)
4. Verify Content-Type is `multipart/form-data`

### No Predictions Returned

1. Verify backend response format matches specification
2. Check all required fields in response: `row_number`, `prediction`, `status`, `fraud_probability`
3. Ensure prediction is 0 or 1 (integer)
4. Ensure fraud_probability is 0-100 (float)

### Wrong Results Displayed

1. Verify row_number matches input order (1-based)
2. Verify prediction value (0=Legitimate, 1=Fraudulent)
3. Check status text matches prediction

## Performance Notes

- **Timeout**: 30 seconds for file upload
- **Max batch size**: Depends on backend (recommend < 100k rows)
- **Mock fallback**: 2 seconds processing time
- **Real backend**: ~1-2 seconds for 5 rows

## Production Deployment

For production:
1. Update `NEXT_PUBLIC_API_URL` to production backend URL
2. Use HTTPS for file uploads
3. Add CORS configuration to FastAPI
4. Implement rate limiting on backend
5. Add authentication/authorization as needed
