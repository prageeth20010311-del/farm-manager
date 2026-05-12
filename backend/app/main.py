from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas, crud, auth
from .database import engine, get_db
from fastapi.security import OAuth2PasswordRequestForm

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Farm Manager API",
    description="Backend API for the Agriculture App",
    version="1.0.0",
)

# Set up CORS middleware to allow requests from the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Farm Manager API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

# Authentication
@app.post("/auth/login", response_model=schemas.Token)
def login(db: Session = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()):
    user = crud.get_user_by_username(db, username=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.username})
    
    # Get farmer name if it's a farmer
    name = user.username
    if user.role == "farmer" and user.farmer_id:
        farmer = crud.get_farmer(db, farmer_id=user.farmer_id)
        if farmer:
            name = farmer.name
    elif user.role == "admin":
        name = "Administrator"

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "farmer_id": user.farmer_id,
        "name": name
    }

@app.get("/auth/me", response_model=schemas.User)
def read_users_me(current_user: models.User = Depends(auth.get_current_active_user)):
    return current_user

# Farmers
@app.get("/farmers/{farmer_id}", response_model=schemas.Farmer)
def read_farmer(farmer_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    # Farmers can only see their own profile, admins can see any
    if current_user.role != "admin" and current_user.farmer_id != farmer_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    db_farmer = crud.get_farmer(db, farmer_id=farmer_id)
    if db_farmer is None:
        raise HTTPException(status_code=404, detail="Farmer not found")
    return db_farmer

# Vegetables
@app.get("/vegetables/", response_model=List[schemas.Vegetable])
def read_vegetables(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    return crud.get_vegetables(db)

# Markets
@app.get("/markets/", response_model=List[schemas.Market])
def read_markets(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    return crud.get_markets(db)

# Prices
@app.get("/prices/", response_model=List[schemas.Price])
def read_prices(market_id: int = None, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    return crud.get_latest_prices(db, market_id=market_id)

# Crops
@app.get("/farmers/{farmer_id}/crops/", response_model=List[schemas.FarmerCrop])
def read_farmer_crops(farmer_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role != "admin" and current_user.farmer_id != farmer_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return crud.get_farmer_crops(db, farmer_id=farmer_id)

@app.post("/crops/", response_model=schemas.FarmerCrop)
def create_crop(crop: schemas.FarmerCropCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role != "admin" and current_user.farmer_id != crop.farmer_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return crud.create_farmer_crop(db=db, crop=crop)

# Alerts
@app.get("/farmers/{farmer_id}/alerts/", response_model=List[schemas.PriceAlert])
def read_farmer_alerts(farmer_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role != "admin" and current_user.farmer_id != farmer_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return crud.get_farmer_alerts(db, farmer_id=farmer_id)

@app.post("/alerts/", response_model=schemas.PriceAlert)
def create_alert(alert: schemas.PriceAlertCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role != "admin" and current_user.farmer_id != alert.farmer_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return crud.create_price_alert(db=db, alert=alert)
