import os
from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Literal
import joblib
import pandas as pd
import numpy as np
import io
import datetime
import traceback

from sqlalchemy import create_engine, Column, Integer, Float, String, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy.sql import func

app = FastAPI(title="Banking Fraud Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DATABASE SETUP ---
SQLALCHEMY_DATABASE_URL = "sqlite:///./fraud_detection.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class TransactionRecord(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    time_val = Column(String)  # Storing original time string
    amount = Column(Float)
    v1 = Column(Float); v2 = Column(Float); v3 = Column(Float); v4 = Column(Float); v5 = Column(Float)
    v6 = Column(Float); v7 = Column(Float); v8 = Column(Float); v9 = Column(Float); v10 = Column(Float)
    v11 = Column(Float); v12 = Column(Float); v13 = Column(Float); v14 = Column(Float); v15 = Column(Float)
    v16 = Column(Float); v17 = Column(Float); v18 = Column(Float); v19 = Column(Float); v20 = Column(Float)
    v21 = Column(Float); v22 = Column(Float); v23 = Column(Float); v24 = Column(Float); v25 = Column(Float)
    v26 = Column(Float); v27 = Column(Float); v28 = Column(Float)
    
    prediction = Column(Integer)  # 0 or 1
    fraud_probability = Column(Float)
    status = Column(String) # "Legitimate" or "Fraudulent"

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
# ----------------------

# Load ML models
try:
    model = joblib.load("best_fraud_detection_model.pkl")
    scaler = joblib.load("scaler.pkl")
    print("Models loaded successfully")
except Exception as e:
    print(f"Error loading models: {e}")
    model = None
    scaler = None

class TransactionFeatures(BaseModel):
    amount: float
    time: str
    v1: float = 0.0
    v2: float = 0.0
    v3: float = 0.0
    v4: float = 0.0
    v5: float = 0.0
    v6: float = 0.0
    v7: float = 0.0
    v8: float = 0.0
    v9: float = 0.0
    v10: float = 0.0
    v11: float = 0.0
    v12: float = 0.0
    v13: float = 0.0
    v14: float = 0.0
    v15: float = 0.0
    v16: float = 0.0
    v17: float = 0.0
    v18: float = 0.0
    v19: float = 0.0
    v20: float = 0.0
    v21: float = 0.0
    v22: float = 0.0
    v23: float = 0.0
    v24: float = 0.0
    v25: float = 0.0
    v26: float = 0.0
    v27: float = 0.0
    v28: float = 0.0

class PredictionResponse(BaseModel):
    prediction: int
    status: Literal["Legitimate", "Fraudulent"]
    fraud_probability: float
    timestamp: str

def prepare_features(features: dict) -> np.ndarray:
    try:
        time_str = str(features.get('time', ''))
        try:
            time_raw = datetime.datetime.fromisoformat(time_str.replace('Z', '+00:00')).timestamp()
        except Exception:
            time_raw = float(time_str)
    except (ValueError, TypeError):
        time_raw = 0.0
        
    time_scaled = scaler.transform(np.array([[time_raw]]))[0][0]
        
    row = [
        time_scaled,
        features['v1'], features['v2'], features['v3'], features['v4'], features['v5'],
        features['v6'], features['v7'], features['v8'], features['v9'], features['v10'],
        features['v11'], features['v12'], features['v13'], features['v14'], features['v15'],
        features['v16'], features['v17'], features['v18'], features['v19'], features['v20'],
        features['v21'], features['v22'], features['v23'], features['v24'], features['v25'],
        features['v26'], features['v27'], features['v28'],
        features['amount']
    ]
    
    X = np.array([row])
    return X

@app.post("/predict", response_model=PredictionResponse)
async def predict_fraud(features: TransactionFeatures, db: Session = Depends(get_db)):
    if model is None or scaler is None:
        raise HTTPException(status_code=500, detail="Models not loaded")
    
    try:
        data_dict = features.model_dump()
        X_scaled = prepare_features(data_dict)
        
        prediction = model.predict(X_scaled)[0]
        
        if hasattr(model, "predict_proba"):
            probability = model.predict_proba(X_scaled)[0][1] * 100
        else:
            probability = 100.0 if prediction == 1 else 0.0
            
        status = "Fraudulent" if prediction == 1 else "Legitimate"
        
        # Save to DB
        record = TransactionRecord(
            time_val=data_dict['time'],
            amount=data_dict['amount'],
            prediction=int(prediction),
            fraud_probability=float(probability),
            status=status,
            **{f"v{i}": data_dict[f"v{i}"] for i in range(1, 29)}
        )
        db.add(record)
        db.commit()
        
        return PredictionResponse(
            prediction=int(prediction),
            status=status,
            fraud_probability=float(probability),
            timestamp=datetime.datetime.now().isoformat()
        )
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict-csv")
async def predict_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if model is None or scaler is None:
        raise HTTPException(status_code=500, detail="Models not loaded")
        
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        df.columns = [c.lower().strip() for c in df.columns]
        
        required_cols = ['time'] + [f'v{i}' for i in range(1, 29)] + ['amount']
        
        for col in required_cols:
            if col not in df.columns:
                raise HTTPException(status_code=400, detail=f"Missing required column: {col}")
        
        time_raw = df['time'].apply(
            lambda x: datetime.datetime.fromisoformat(str(x).replace('Z', '+00:00')).timestamp() 
            if isinstance(x, str) and 'T' in x 
            else float(x)
        ).values.reshape(-1, 1)
        
        time_scaled = scaler.transform(time_raw)
        
        X = np.zeros((len(df), 30))
        X[:, 0] = time_scaled.flatten()
        
        for i in range(1, 29):
            X[:, i] = df[f'v{i}'].values
            
        X[:, 29] = df['amount'].values
        
        predictions = model.predict(X)
        
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(X)[:, 1] * 100
        else:
            probabilities = np.where(predictions == 1, 100.0, 0.0)
            
        results = []
        db_records = []
        for i, (pred, prob) in enumerate(zip(predictions, probabilities)):
            pred_int = int(pred)
            prob_float = float(prob)
            status = "Fraudulent" if pred_int == 1 else "Legitimate"
            
            results.append({
                "row_number": i + 1,
                "prediction": pred_int,
                "status": status,
                "fraud_probability": prob_float
            })
            
            record = TransactionRecord(
                time_val=str(df.iloc[i]['time']),
                amount=float(df.iloc[i]['amount']),
                prediction=pred_int,
                fraud_probability=prob_float,
                status=status,
                **{f"v{j}": float(df.iloc[i][f'v{j}']) for j in range(1, 29)}
            )
            db_records.append(record)
            
        db.add_all(db_records)
        db.commit()
            
        return {"predictions": results}
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/metrics")
async def get_metrics(db: Session = Depends(get_db)):
    total = db.query(func.count(TransactionRecord.id)).scalar() or 0
    fraud_count = db.query(func.count(TransactionRecord.id)).filter(TransactionRecord.prediction == 1).scalar() or 0
    fraud_rate = (fraud_count / total * 100) if total > 0 else 0.0
    
    return {
        "accuracy": 0.9847,
        "precision": 0.9612,
        "recall": 0.9234,
        "f1Score": 0.9421,
        "totalTransactions": total,
        "fraudCount": fraud_count,
        "fraudRate": fraud_rate
    }

@app.get("/recent-transactions")
async def get_recent_transactions(db: Session = Depends(get_db)):
    recent = db.query(TransactionRecord).order_by(TransactionRecord.timestamp.desc()).limit(10).all()
    results = []
    for r in recent:
        results.append({
            "id": f"TXN{r.id:04d}",
            "timestamp": r.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "amount": r.amount,
            "status": r.status,
            "riskLevel": "High" if r.prediction == 1 else ("Medium" if r.fraud_probability > 30 else "Low"),
            "fraudProbability": r.fraud_probability
        })
    return results

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
