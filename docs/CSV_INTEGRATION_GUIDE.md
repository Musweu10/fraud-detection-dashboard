# CSV Upload Integration Guide

## Overview

The Banking Fraud Detection Dashboard now includes a **Batch CSV Upload** feature that allows users to upload a CSV file containing multiple transactions for batch fraud detection analysis. Each transaction is sent to the FastAPI backend for prediction, and results are displayed in a comprehensive results table with summary statistics.

## Features

### CSV Upload Interface
- **File Upload**: Drag-and-drop or click to upload CSV files
- **Format Validation**: Automatic validation of required columns (Time, Amount, V1-V28)
- **Error Handling**: Clear error messages for missing or invalid data

### Results Display
- **Results Table**: Shows prediction for each transaction with:
  - Row number
  - Prediction (Fraud/Legitimate)
  - Status 
  - Fraud probability (percentage)
  - Risk level (Low/Medium/High)
  
- **Download**: Export results as CSV file

### Summary Statistics
- **Total Transactions Analyzed**: Count of all transactions processed
- **Legitimate Count**: Number of transactions classified as legitimate
- **Fraudulent Count**: Number of transactions classified as fraudulent
- **Highest Fraud Probability**: Maximum fraud probability detected

## CSV File Format

### Required Columns
Your CSV file must include the following columns in the header row:

```
time,amount,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19,v20,v21,v22,v23,v24,v25,v26,v27,v28
```

### Column Descriptions

| Column | Type | Description | Example |
|--------|------|-------------|---------|
| `time` | string | Transaction timestamp in ISO 8601 format | `2026-07-01T10:30:00` |
| `amount` | number | Transaction amount in USD (can be negative) | `150.25` |
| `v1-v28` | number | Anonymized PCA-transformed features | `0.11`, `-0.25`, etc. |

### Example CSV

```csv
time,amount,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19,v20,v21,v22,v23,v24,v25,v26,v27,v28
2026-07-01T10:30:00,-1.5,0.11,0.25,-0.12,0.45,0.32,-0.18,0.08,0.22,-0.35,0.41,0.19,-0.27,0.13,0.06,-0.09,0.33,0.15,-0.21,0.28,0.11,-0.14,0.42,0.09,-0.31,0.25,0.17,-0.11,0.38
2026-07-01T11:15:00,150.25,0.21,-0.15,0.33,0.18,-0.22,0.44,0.09,-0.29,0.35,0.12,0.41,0.24,-0.17,0.31,0.14,-0.26,0.43,0.08,-0.32,0.37,0.19,-0.13,0.45,0.11,-0.28,0.39,0.16,-0.25,0.34
2026-07-01T12:45:00,89.99,0.31,0.12,-0.18,0.42,0.27,-0.11,0.39,0.14,-0.24,0.46,0.06,-0.19,0.51,0.22,-0.15,0.36,0.18,-0.30,0.40,0.13,-0.22,0.35,0.20,-0.16,0.48,0.10,-0.29,0.38
```

## How It Works

### Frontend Process (CSVUpload Component)

1. **File Upload**
   - User selects a CSV file via the upload button
   - Browser reads the file as text

2. **CSV Parsing**
   - Custom CSV parser handles quoted fields and escaped characters
   - Parses rows and columns from the CSV text

3. **Validation**
   - Checks for required columns (case-insensitive)
   - Validates that CSV has at least one data row plus headers
   - Reports missing columns with clear error messages

4. **Transaction Processing**
   - Loops through each data row
   - Constructs `TransactionFeatures` object with all 28 features
   - Sends each transaction to the FastAPI backend at `http://127.0.0.1:8000/predict`

5. **Results Collection**
   - Collects all predictions from the backend
   - Handles errors gracefully (per-row error tracking)
   - Calculates summary statistics

6. **Results Display**
   - Shows results in an interactive table
   - Displays summary cards with key metrics
   - Provides download button for CSV export

### Backend API Contract

#### Prediction Endpoint

**URL**: `http://127.0.0.1:8000/predict`  
**Method**: `POST`  
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "amount": 150.25,
  "time": "2026-07-01T10:30:00",
  "v1": 0.11,
  "v2": 0.25,
  ...
  "v28": 0.38
}
```

**Response**:
```json
{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 2.5,
  "timestamp": "2026-07-01T14:35:00Z"
}
```

**Response Fields**:
- `prediction` (int): 0 = Legitimate, 1 = Fraudulent
- `status` (string): "Legitimate" or "Fraudulent"
- `fraud_probability` (float): Fraud probability as percentage (0-100)
- `timestamp` (string): ISO 8601 timestamp when prediction was made

## Backend Setup

### Using the Example Backend

We provide `backend_example.py` as a reference implementation:

```bash
# 1. Install dependencies
pip install fastapi uvicorn python-multipart

# 2. Run the backend
python backend_example.py
# or
uvicorn backend_example:app --reload --port 8000

# 3. Check if it's running
curl http://localhost:8000/health
```

### Integrating Your ML Model

The `calculate_fraud_probability()` function in `backend_example.py` is where you should integrate your trained ML model:

```python
def calculate_fraud_probability(features: TransactionFeatures) -> float:
    """Replace this with your actual ML model"""
    
    # Load your trained model
    model = load_model('path/to/your/model.pkl')
    
    # Prepare features as numpy array
    feature_array = np.array([
        features.v1, features.v2, ..., features.v28,
        features.amount
    ])
    
    # Get prediction
    prediction_probability = model.predict_proba(feature_array.reshape(1, -1))
    fraud_probability = prediction_probability[0, 1] * 100
    
    return fraud_probability
```

## Error Handling

### CSV Parsing Errors
- **Empty file**: Shows "CSV file must contain headers and at least one data row"
- **Missing columns**: Lists specific missing columns
- **Invalid format**: General CSV parsing error message

### API Errors
- **Connection refused**: Ensure FastAPI backend is running on `http://127.0.0.1:8000`
- **Invalid response**: Backend response doesn't match expected format
- **Network error**: Connection timeout or network unreachable

### Data Errors
- **Invalid amount**: Non-numeric values in amount column
- **Invalid features**: Non-numeric values in V1-V28 columns
- **Missing time**: Time column is empty or missing format

## Performance Considerations

### Sequential Processing
Currently, transactions are sent to the backend sequentially (one at a time). This ensures:
- Proper error tracking per transaction
- Clear progress indication
- Manageable network load

### Optimization Options
For large CSV files (1000+ rows), consider:

1. **Batch Processing**
   - Modify backend to accept `/batch-predict` endpoint
   - Send multiple transactions in one request
   - Reduces overhead and network calls

2. **Parallel Requests**
   - Send multiple requests concurrently
   - Use Promise.all() for parallel processing
   - Requires careful rate limiting

3. **Streaming**
   - Process results as they arrive
   - Update UI progressively
   - Better UX for large files

### Example Batch Implementation

```typescript
// Frontend: Group transactions into batches
const batchSize = 50;
for (let i = 0; i < transactions.length; i += batchSize) {
  const batch = transactions.slice(i, i + batchSize);
  const batchResults = await fetch('http://127.0.0.1:8000/batch-predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(batch)
  });
  // Process results
}
```

```python
# Backend: Handle batch predictions
@app.post("/batch-predict")
async def batch_predict(transactions: List[TransactionFeatures]):
    results = []
    for transaction in transactions:
        prediction = calculate_fraud_probability(transaction)
        results.append({...})
    return results
```

## Monitoring and Logging

### Frontend Logging
The CSVUpload component uses `console.log("[v0]...")` for debugging:
- Transaction requests: `console.log('[v0] Sending prediction request...')`
- Processing status: Visible in browser DevTools

### Backend Logging
Add logging to your FastAPI backend:

```python
import logging

logger = logging.getLogger(__name__)

@app.post("/predict")
async def predict_fraud(features: TransactionFeatures):
    logger.info(f"Prediction request: amount={features.amount}")
    prediction = calculate_fraud_probability(features)
    logger.info(f"Prediction result: {prediction}")
    return PredictionResponse(...)
```

## Testing

### Manual Testing
1. Download the example CSV from `public/test-transactions.csv`
2. Go to Dashboard → Batch Upload tab
3. Click "Upload CSV File"
4. Select the test CSV
5. Wait for results
6. Verify predictions are reasonable
7. Download results as CSV

### Automated Testing

```python
# test_api.py
import requests
import json

def test_predict_endpoint():
    payload = {
        "amount": 150.25,
        "time": "2026-07-01T10:30:00",
        "v1": 0.11,
        # ... all 28 features
    }
    
    response = requests.post(
        "http://127.0.0.1:8000/predict",
        json=payload
    )
    
    assert response.status_code == 200
    assert "prediction" in response.json()
    assert "fraud_probability" in response.json()

if __name__ == "__main__":
    test_predict_endpoint()
    print("✓ API test passed")
```

## Troubleshooting

### CSV Upload Button Not Working
- **Issue**: No response when clicking upload
- **Solution**: Check browser console for errors, ensure dev server is running

### Backend Connection Refused
- **Issue**: "Connection refused at http://127.0.0.1:8000"
- **Solution**: 
  ```bash
  python backend_example.py  # or uvicorn backend_example:app --reload
  ```

### CSV Not Recognized as Valid
- **Issue**: "Missing required columns"
- **Solution**: Verify CSV headers are lowercase and match expected format

### Results Show Errors for All Rows
- **Issue**: All transactions have "Error" status
- **Solution**: 
  1. Check FastAPI backend is running
  2. Verify response format matches `PredictionResponse` schema
  3. Check browser console for detailed error messages

### Memory Issues with Large Files
- **Issue**: Browser crashes with very large CSV files
- **Solution**: 
  - Process in batches (see Performance section)
  - Limit CSV to 10,000 rows per upload

## API Response Examples

### Successful Prediction
```json
{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 2.5,
  "timestamp": "2026-07-01T14:35:00Z"
}
```

### Fraudulent Transaction
```json
{
  "prediction": 1,
  "status": "Fraudulent",
  "fraud_probability": 87.3,
  "timestamp": "2026-07-01T14:35:05Z"
}
```

## Security Considerations

1. **Input Validation**
   - All CSV data is validated on the frontend
   - Backend should also validate all inputs

2. **File Size Limits**
   - Set maximum CSV file size (e.g., 50MB)
   - Monitor processing time per transaction

3. **Rate Limiting**
   - Implement rate limits on `/predict` endpoint
   - Prevent abuse from automated requests

4. **Data Privacy**
   - Don't log sensitive transaction amounts
   - Encrypt data in transit (use HTTPS in production)
   - Implement proper access controls

## Future Enhancements

1. **Progress Indication**
   - Show progress bar during batch processing
   - Estimate time remaining

2. **Resume Functionality**
   - Save partially processed results
   - Allow resuming interrupted uploads

3. **Advanced Filtering**
   - Filter results by fraud probability range
   - Sort by any column

4. **Export Options**
   - Export to Excel, JSON, PDF
   - Custom report generation

5. **Scheduled Batch Processing**
   - Schedule CSV processing at specific times
   - Automated daily/weekly analysis

## Resources

- **Frontend Component**: `components/fraud-detection/CSVUpload.tsx`
- **API Client**: `lib/api-client.ts`
- **Type Definitions**: `lib/types.ts`
- **Example Backend**: `backend_example.py`
- **Dashboard Page**: `app/dashboard/page.tsx`

## Support

For issues or questions:
1. Check the browser console for error messages
2. Review the API response in the Network tab
3. Verify CSV format matches requirements
4. Ensure FastAPI backend is running and accessible
5. Check `NEXT_PUBLIC_API_URL` environment variable if using custom API URL
