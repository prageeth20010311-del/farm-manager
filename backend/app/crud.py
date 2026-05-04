from sqlalchemy.orm import Session
from . import models, schemas
from datetime import date

# Farmer
def get_farmer(db: Session, farmer_id: int):
    return db.query(models.Farmer).filter(models.Farmer.id == farmer_id).first()

def get_farmers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Farmer).offset(skip).limit(limit).all()

def create_farmer(db: Session, farmer: schemas.FarmerCreate):
    db_farmer = models.Farmer(**farmer.dict())
    db.add(db_farmer)
    db.commit()
    db.refresh(db_farmer)
    return db_farmer

# Vegetable
def get_vegetables(db: Session):
    return db.query(models.Vegetable).all()

# Market
def get_markets(db: Session):
    return db.query(models.Market).all()

# Price
def get_latest_prices(db: Session, market_id: int = None):
    query = db.query(models.Price)
    if market_id:
        query = query.filter(models.Price.market_id == market_id)
    return query.order_by(models.Price.recorded_on.desc()).all()

# FarmerCrop
def get_farmer_crops(db: Session, farmer_id: int):
    return db.query(models.FarmerCrop).filter(models.FarmerCrop.farmer_id == farmer_id).all()

def create_farmer_crop(db: Session, crop: schemas.FarmerCropCreate):
    db_crop = models.FarmerCrop(**crop.dict())
    db.add(db_crop)
    db.commit()
    db.refresh(db_crop)
    return db_crop

# PriceAlert
def get_farmer_alerts(db: Session, farmer_id: int):
    return db.query(models.PriceAlert).filter(models.PriceAlert.farmer_id == farmer_id).all()

def create_price_alert(db: Session, alert: schemas.PriceAlertCreate):
    db_alert = models.PriceAlert(**alert.dict())
    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)
    return db_alert
