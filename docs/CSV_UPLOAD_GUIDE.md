# CSV Batch Upload Feature - Complete Guide

## Overview

The Fraud Detection System now includes a powerful **Batch CSV Upload** feature that allows financial institutions to analyze multiple transactions at once. Simply upload a CSV file containing transaction data, and the system will process each transaction through the fraud detection model and return detailed results.

## Features

### 1. CSV Upload Interface
- **Visual drag-and-drop zone** with clear instructions
- **File selection button** for standard file picker dialog
- **Real-time visual feedback** during processing
- **Demo CSV button** for testing with sample data

### 2. Transaction Processing
- **Batch processing**: Upload and analyze multiple transactions simultaneously
- **Row-by-row predictions**: Each transaction is sent to the fraud detection model
- **Real-time updates**: Results are displayed as they're processed
- **Error handling**: Gracefully handles errors per transaction

### 3. Results Display
Shows comprehensive information for each analyzed transaction:
- **Row number**: Original CSV row identifier
- **Prediction**: 0 (Legitimate) or 1 (Fraudulent)
- **Status**: "Legitimate" or "Fraudulent" label
- **Fraud Probability**: Percentage confidence score (0-100%)
- **Risk Level**: Color-coded indicator (Low/Medium/High)

### 4. Summary Statistics
After processing, view a quick summary:
- **Total Transactions Analyzed**: Count of all rows processed
- **Legitimate Count**: Number of legitimate transactions (green)
- **Fraudulent Count**: Number of flagged fraudulent transactions (red)
- **Highest Risk**: Maximum fraud probability detected (orange)

### 5. Results Export
- **Download Results**: Export all results as a CSV file
- **Timestamped filename**: Results include date in filename
- **Complete data**: Includes row number, prediction, status, probability, and risk level

## CSV File Format

Your CSV file must contain the following columns:

```
time,amount,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19,v20,v21,v22,v23,v24,v25,v26,v27,v28
```

### Column Descriptions:

| Column | Type | Description | Example |
|--------|------|-------------|---------|
| time | String (ISO 8601) | Transaction timestamp | 2026-07-01T10:30:00 |
| amount | Float | Transaction amount in USD/local currency | 150.25 |
| v1-v28 | Float | PCA-transformed anonymized features | 0.15, -0.23, etc. |

### Example CSV:
```csv
time,amount,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18,v19,v20,v21,v22,v23,v24,v25,v26,v27,v28
2026-07-01T10:30:00,-1.5,0.11,0.25,-0.12,0.45,0.32,-0.18,0.08,0.22,-0.35,0.41,0.19,-0.27,0.13,0.06,-0.09,0.33,0.15,-0.21,0.28,0.11,-0.14,0.42,0.09,-0.31,0.25,0.17,-0.11,0.38
2026-07-01T11:15:00,150.25,0.21,-0.15,0.33,0.18,-0.22,0.44,0.09,-0.29,0.35,0.12,0.41,0.24,-0.17,0.31,0.14,-0.26,0.43,0.08,-0.32,0.37,0.19,-0.13,0.45,0.11,-0.28,0.39,0.16,-0.25,0.34
```

## How to Use

### Step 1: Navigate to Batch Upload
1. Open the Fraud Detection System dashboard
2. Click the **"📁 Batch Upload"** tab

### Step 2: Upload CSV File

**Option A: Select File**
1. Click the **"Select CSV File"** button
2. Choose your CSV file from your computer
3. System automatically begins processing

**Option B: Drag & Drop**
1. Drag your CSV file onto the drop zone
2. Drop the file to begin processing
3. Visual feedback indicates active drop zone

**Option C: Use Demo Data**
1. Click **"Load Demo CSV"** button
2. System loads and processes sample transactions
3. See results immediately for testing

### Step 3: Monitor Processing
- **Processing indicator** shows "Processing CSV..." during analysis
- Each transaction is sent to the FastAPI backend
- Results accumulate as they're received
- System falls back to mock predictions if backend unavailable

### Step 4: Review Results

The results display includes:

**Summary Cards** (Top section):
- Total Analyzed: 5
- Legitimate: 4 (green)
- Fraudulent: 1 (red)
- Highest Risk: 87.3% (orange)

**Results Table** (Bottom section):
- Sortable columns for easy review
- Color-coded prediction status (green/red)
- Risk levels (Low/Medium/High) with visual color coding
- Download button to export results

### Step 5: Export Results

1. Review the detection results in the table
2. Click **"Download Results"** button
3. CSV file downloads automatically
4. Filename format: `fraud-detection-results-YYYY-MM-DD.csv`

## Backend Integration

### API Endpoint

The system sends each transaction to your FastAPI backend:

```http
POST /predict
Content-Type: application/json

{
  "time": "2026-07-01T10:30:00",
  "amount": 150.25,
  "v1": 0.15,
  "v2": -0.23,
  ...
  "v28": 0.38
}
```

### Expected Response

```json
{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 5.23,
  "timestamp": "2026-07-01T10:30:00Z"
}
```

### Setting API Endpoint

Configure your API endpoint in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

If no backend is configured, the system uses mock predictions for testing.

## Error Handling

### Validation Errors
- **Missing columns**: System alerts if required columns are missing
- **Invalid format**: CSV parsing errors are caught and reported
- **Empty file**: System requires at least one header and one data row

### Processing Errors
- **Per-row errors**: Individual transaction errors don't stop batch processing
- **Fallback mode**: Uses mock predictions if backend unavailable
- **Detailed logging**: Browser console shows detailed error information

### Visual Error Display
- **Error banner**: Red alert box shows validation errors
- **Per-row errors**: Individual rows marked with error status
- **Error messages**: Hoverable tooltips explain specific issues

## Performance Considerations

### Processing Speed
- **Network dependent**: Each transaction makes an API call
- **Typical speed**: 100-200ms per transaction
- **Batch of 5**: Approximately 1-2 seconds total (sequential)
- **Batch of 100**: Approximately 10-20 seconds total

### Optimization Tips
1. **Limit batch size** to 50-100 transactions for best UX
2. **Monitor API performance** for bottlenecks
3. **Use load balancing** for high-volume processing
4. **Consider async queues** for enterprise deployments

## Testing

### With Demo Data
1. Click "Load Demo CSV" for immediate testing
2. 5 sample transactions process in ~10 seconds
3. Verify system functionality without backend setup

### With Real Backend
1. Start your FastAPI server: `python app.py`
2. Confirm endpoint: `http://127.0.0.1:8000/predict`
3. Upload CSV via browser
4. Monitor console for detailed logs

### With Custom CSV
1. Create CSV following format above
2. Ensure all 30 columns present (time, amount, v1-v28)
3. Test with small batch (5-10 rows)
4. Scale up once verified

## Troubleshooting

### File Upload Not Working

**Problem**: Button doesn't respond or file picker doesn't open

**Solution**:
1. Ensure browser supports HTML5 File API
2. Try refreshing page
3. Check browser console for errors (F12)
4. Try different browser if issue persists

### API Connection Failed

**Problem**: "Backend unavailable" message or all mock predictions

**Solution**:
1. Verify FastAPI server is running: `lsof -i :8000`
2. Check endpoint: `curl http://127.0.0.1:8000/predict -X POST`
3. Confirm `.env.local` has correct `NEXT_PUBLIC_API_URL`
4. Check browser console for CORS errors
5. Review FastAPI CORS configuration

### CSV Validation Errors

**Problem**: "Missing required columns" error

**Solution**:
1. Verify CSV has exactly these columns:
   - `time` (ISO format: 2026-07-01T10:30:00)
   - `amount` (numeric value)
   - `v1` through `v28` (28 numeric columns)
2. Check column names are lowercase
3. Ensure no extra spaces or hidden characters
4. Try exporting from Excel as CSV (UTF-8 encoded)

### Slow Processing

**Problem**: Results take too long to appear

**Solution**:
1. Check backend API response time
2. Monitor network tab in browser DevTools
3. Reduce batch size to test
4. Check server logs for bottlenecks
5. Consider implementing batch endpoints in backend

## Advanced Features

### Batch Processing API (Future)

For faster processing of large batches:

```http
POST /predict-batch
Content-Type: application/json

{
  "transactions": [
    { "time": "...", "amount": 100, "v1": 0.1, ... },
    { "time": "...", "amount": 200, "v1": 0.2, ... }
  ]
}
```

### Scheduled Processing (Future)

Upload CSV and process asynchronously:

```http
POST /predict-async
Content-Type: multipart/form-data

file: <csv_file>
notification_webhook: https://your-server.com/webhook
```

## Security Considerations

### Data Privacy
- **Client-side processing**: CSV parsing happens in browser
- **API transmission**: Only structured transaction data sent
- **No logging**: Transaction details not stored locally
- **HTTPS recommended**: Use SSL/TLS in production

### GDPR Compliance
- **Data retention**: Results deleted after download
- **No cookies**: No tracking or personal data stored
- **Encryption**: Recommend HTTPS for all transactions
- **Audit logs**: Implement server-side logging per requirements

## Support

### Getting Help

1. **Check console logs**: Press F12 to open DevTools
2. **Review error messages**: Red alert boxes contain details
3. **Contact support**: Reach out with error text and CSV sample
4. **Check documentation**: Refer to README.md for general info

### Reporting Issues

Include the following when reporting problems:
- Error message (exact text)
- Browser and version
- CSV file structure (headers)
- Number of rows in batch
- Backend API response (if applicable)
- Console error logs (F12 > Console tab)

## Examples

### Example 1: Testing with Demo Data
1. Open dashboard
2. Navigate to "Batch Upload" tab
3. Click "Load Demo CSV"
4. Wait for processing (10 seconds)
5. View 5 sample results
6. Click "Download Results" to export

### Example 2: Real Production Workflow
1. Export transactions from banking database
2. Ensure CSV format compliance
3. Upload file via browser
4. Review results in real-time
5. Flag suspicious transactions for review
6. Download results for audit trail
7. Integrate results into risk management system

### Example 3: Batch Testing with Custom Data
1. Prepare test CSV with 10-20 transactions
2. Mix normal and suspicious patterns
3. Upload via "Select CSV File"
4. Compare predictions against expected results
5. Iterate on feature engineering if needed

## Performance Benchmarks

### System Requirements
- **Minimum**: 2GB RAM, Chrome 90+
- **Recommended**: 4GB RAM, modern browser
- **Network**: 2Mbps+ connection (for API calls)

### Typical Processing Times
- **Per transaction**: 100-200ms (including API latency)
- **5 transactions**: 1-2 seconds
- **20 transactions**: 3-5 seconds
- **100 transactions**: 15-25 seconds

### Optimization Recommendations
- Keep batch size ≤ 50 for snappy UI
- Implement server-side batching for 1000+ rows
- Use async processing for scheduled jobs
- Cache predictions for identical transactions

---

For more information, see:
- [README.md](README.md) - Project overview
- [SETUP_FASTAPI.md](SETUP_FASTAPI.md) - Backend setup guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture details
