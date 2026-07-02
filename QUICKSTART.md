# Quick Start Guide

Get the Banking Fraud Detection System running in 2 minutes.

## 1. Start the System

We have provided a unified bash script to launch both the FastAPI backend (on port 8000) and the Next.js frontend (on port 3000) simultaneously in the background.

```bash
# Ensure you are in the project root directory
cd /Users/user/Desktop/project/fraud-detection-dashboard

# Make scripts executable (only needed once)
chmod +x start.sh stop.sh restart.sh

# Start both backend and frontend
./start.sh
```

Output:
```
=========================================
 Starting Fraud Detection System
=========================================
[1/2] Starting FastAPI Backend...
  -> Backend is running on http://127.0.0.1:8000 (PID: 12345)
[2/2] Starting Next.js Frontend...
  -> Frontend is running on http://localhost:3000 (PID: 12346)

=========================================
 System is successfully running in the background!
 - Dashboard UI: http://localhost:3000
 - API Endpoints: http://127.0.0.1:8000
```

## 2. Managing the Services

You can easily stop or restart the services using the provided scripts:

- **To Stop the System:**
  ```bash
  ./stop.sh
  ```
- **To Restart the System:**
  ```bash
  ./restart.sh
  ```
- **To View Logs:**
  ```bash
  tail -f fastapi.log
  tail -f nextjs.log
  ```

## 3. Open in Browser

Visit: **http://localhost:3000**

## 4. Navigate to Dashboard

Click **"Access Dashboard →"** or go to: **http://localhost:3000/dashboard**

## 5. Try the System

### Option A: Submit a Transaction (Real-time ML Inference)
1. Enter Amount: `150.00`
2. Select a Date & Time.
3. All features (V1-V28) are pre-filled with 0 (modify if you want).
4. Click **"Analyze Transaction"**
5. The Next.js frontend sends this to the FastAPI backend which scales the Time, passes it to the `RandomForestClassifier`, and stores the result in SQLite.
6. See the fraud classification in the **"Last Result"** card.

### Option B: Batch Upload a CSV
1. Scroll down the Transaction Entry form and click "Upload CSV File" or select the "Batch Upload" tab.
2. Upload the provided `test-upload.csv` file.
3. Watch the system rapidly parse, predict, and insert multiple transactions into the database.

### Option C: Explore Monitoring Feed (Database Driven)
1. Click **"Monitoring Feed"** tab
2. View the 10 most recent transactions pulled directly from the `fraud_detection.db` SQLite database!
3. Use dropdown to **Sort By**: Most Recent, Amount, or Risk
4. Use dropdown to **Filter By**: Status (Legitimate, Fraudulent, Review)

### Option D: View Analytics (Database Driven)
1. Click **"Analytics"** tab
2. See the dynamic `Total Transactions` and `Fraud Rate` calculated natively based on all inference history.

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Focus Next Tab | `Ctrl + Tab` |
| Focus Previous Tab | `Ctrl + Shift + Tab` |
| Submit Form | `Enter` (when form is valid) |

## File Locations

- **System Scripts**: `start.sh`, `stop.sh`, `restart.sh`
- **Backend Entrypoint**: `main.py`
- **Database**: `fraud_detection.db`
- **Dashboard UI**: `/app/dashboard/page.tsx`
- **Detailed Documentation**: `/docs/` folder.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Page won't load | Make sure you ran `./start.sh` |
| Port 8000/3000 in use | Run `./stop.sh` to kill lingering processes |
| API Connection Error | Ensure your `.env.local` has `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` |
| Database Error | Check `fastapi.log` to see if SQLite threw an error. |

---

**Ready to go!** The system is live at http://localhost:3000 ✅
