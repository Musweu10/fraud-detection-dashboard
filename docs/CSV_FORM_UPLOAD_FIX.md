# CSV Upload from Transaction Entry Tab - Fixed

## Problem Solved

Previously, the "Upload CSV File" button on the Transaction Entry tab was just a link with `href="#csv-upload"` that didn't actually upload any files. Users couldn't upload CSV files directly from the Transaction Entry form.

## Solution Implemented

The CSV upload button now works directly from the Transaction Entry tab with the following flow:

### 1. File Input Added to TransactionForm

The form now includes a hidden file input (`<input type="file" accept=".csv">`) wrapped in a clickable label.

```tsx
<label className="inline-flex items-center justify-center px-4 py-2 bg-green-600 ...">
  <input
    type="file"
    accept=".csv"
    className="hidden"
    onChange={(e) => {
      const file = e.target.files?.[0]
      if (file) {
        // Store file data in sessionStorage
        const reader = new FileReader()
        reader.onload = (event) => {
          sessionStorage.setItem('csvFileToProcess', event.target?.result as string)
          sessionStorage.setItem('csvFileName', file.name)
          window.dispatchEvent(new CustomEvent('csv-file-ready'))
        }
        reader.readAsText(file)
      }
    }}
  />
  <span className="mr-2">📁</span>
  Upload CSV File
</label>
```

### 2. File Data Stored in SessionStorage

When a user selects a CSV file:
- File contents are read as text
- Stored in `sessionStorage.csvFileToProcess`
- Filename stored in `sessionStorage.csvFileName`
- Custom event `csv-file-ready` is dispatched

### 3. Dashboard Listens for Event

The dashboard now listens for the `csv-file-ready` event and automatically switches to the "Batch Upload" tab:

```tsx
useEffect(() => {
  const handleCSVReady = () => {
    console.log('[v0] CSV file ready, switching to CSV tab')
    setActiveTab('csv')
  }

  window.addEventListener('csv-file-ready', handleCSVReady)
  return () => window.removeEventListener('csv-file-ready', handleCSVReady)
}, [])
```

### 4. CSVUpload Component Auto-Processes File

The CSVUpload component checks for stored CSV data on mount and automatically processes it:

```tsx
useEffect(() => {
  const csvData = sessionStorage.getItem('csvFileToProcess')
  if (csvData && !results.length && !isLoading) {
    const fileName = sessionStorage.getItem('csvFileName') || 'uploaded.csv'
    console.log('[v0] Auto-processing CSV file:', fileName)
    
    // Create a File object from the stored data
    const event = {
      target: {
        files: [new File([csvData], fileName, { type: 'text/csv' })],
      },
    } as unknown as React.ChangeEvent<HTMLInputElement>
    
    // Process the file
    handleFileUpload(event)
    
    // Clean up sessionStorage
    sessionStorage.removeItem('csvFileToProcess')
    sessionStorage.removeItem('csvFileName')
  }
}, [])
```

## User Experience Flow

1. **Transaction Entry Tab**: User clicks "📁 Upload CSV File" button
2. **File Picker**: Browser's file picker opens (filters for .csv files)
3. **File Selected**: User selects a CSV file
4. **Auto-Switch**: Dashboard automatically switches to "Batch Upload" tab
5. **Auto-Process**: CSV file is automatically processed and results displayed

## Supported CSV Format

```csv
time,amount,v1,v2,v3,...,v28
2026-07-01T10:30:00,150.25,0.15,0.11,0.25,...,0.38
2026-07-01T11:15:00,-1.50,0.21,-0.15,0.33,...,0.34
```

**Required Columns:**
- `time` - ISO 8601 format (e.g., 2026-07-01T10:30:00)
- `amount` - Float value (e.g., 150.25)
- `v1` to `v28` - 28 anonymized PCA-transformed features

## Technical Details

### Session Storage Usage

- **csvFileToProcess**: Contains the raw CSV text content
- **csvFileName**: Contains the original filename

### Event System

- **Event Name**: `csv-file-ready`
- **Purpose**: Notifies dashboard to switch to CSV tab
- **Listener**: Dashboard useEffect hook

### Error Handling

- Invalid CSV files: User is alerted with error message
- Missing columns: CSVUpload component validates and shows error
- Row processing errors: Individual rows are marked with errors, batch continues
- Backend unavailable: Automatic fallback to mock predictions

## Testing

To test the CSV upload from the Transaction Entry tab:

1. Go to http://localhost:3000/dashboard
2. You're on the "Transaction Entry" tab
3. Scroll down to the green "📁 Upload CSV File" button
4. Click the button
5. Select a CSV file (must contain: time, amount, v1-v28)
6. Dashboard automatically switches to "Batch Upload" tab
7. CSV file is automatically processed
8. Results display with summary statistics

## Related Files

- `/components/fraud-detection/TransactionForm.tsx` - Updated with file input
- `/components/fraud-detection/CSVUpload.tsx` - Added auto-processing logic
- `/app/dashboard/page.tsx` - Added event listener and tab switching

## Demo Files

- `/public/test-transactions.csv` - Sample CSV for testing demo

## API Integration

When processing CSV rows, each transaction is sent to:

```
POST /predict
http://127.0.0.1:8000/predict

Request:
{
  "time": "2026-07-01T10:30:00",
  "amount": 150.25,
  "v1": 0.15,
  ...
  "v28": 0.38
}

Response:
{
  "prediction": 0,
  "status": "Legitimate",
  "fraud_probability": 5.23,
  "timestamp": "2026-07-01T10:30:00Z"
}
```

## What's New

✅ **Working CSV Upload Button** on Transaction Entry tab
✅ **Automatic Tab Switching** after file selection
✅ **SessionStorage Integration** for seamless data transfer
✅ **Auto-Processing** of uploaded CSV files
✅ **Visual Feedback** during processing
✅ **Comprehensive Error Handling** for invalid files
✅ **Mobile Responsive** file picker
✅ **No Breaking Changes** to existing functionality

The "Upload CSV File" button is now fully functional and provides a seamless experience for users to batch upload and analyze multiple transactions directly from the Transaction Entry form.
