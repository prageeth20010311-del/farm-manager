from pydantic import BaseModel
from datetime import date
from typing import List, Optional
from decimal import Decimal

# Farmer
class FarmerBase(BaseModel):
    name: str
    phone: Optional[str] = None
    location: Optional[str] = None
    district: Optional[str] = None

class FarmerCreate(FarmerBase):
    pass

class Farmer(FarmerBase):
    id: int
    joined_on: date

    class Config:
        from_attributes = True

# Vegetable
class VegetableBase(BaseModel):
    name: str
    category: str
    emoji: Optional[str] = None
    unit: str = "kg"
    color: Optional[str] = None

class VegetableCreate(VegetableBase):
    pass

class Vegetable(VegetableBase):
    id: int

    class Config:
        from_attributes = True

# Market
class MarketBase(BaseModel):
    name: str
    city: Optional[str] = None
    district: Optional[str] = None

class MarketCreate(MarketBase):
    pass

class Market(MarketBase):
    id: int

    class Config:
        from_attributes = True

# Price
class PriceBase(BaseModel):
    vegetable_id: int
    market_id: int
    price_today: Decimal
    price_yesterday: Optional[Decimal] = None
    recorded_on: date

class PriceCreate(PriceBase):
    pass

class Price(PriceBase):
    id: int
    vegetable: Vegetable
    market: Market

    class Config:
        from_attributes = True

# FarmerCrop
class FarmerCropBase(BaseModel):
    farmer_id: int
    vegetable_id: int
    planted_on: date
    total_harvest_days: int
    stage: Optional[str] = None
    is_active: bool = True

class FarmerCropCreate(FarmerCropBase):
    pass

class FarmerCrop(FarmerCropBase):
    id: int
    vegetable: Vegetable

    class Config:
        from_attributes = True

# PriceAlert
class PriceAlertBase(BaseModel):
    farmer_id: int
    vegetable_id: int
    target_price: Decimal
    direction: str = "above"
    is_triggered: bool = False

class PriceAlertCreate(PriceAlertBase):
    pass

class PriceAlert(PriceAlertBase):
    id: int
    vegetable: Vegetable

    class Config:
        from_attributes = True

# User
class UserBase(BaseModel):
    username: str
    role: str
    farmer_id: Optional[int] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int

    class Config:
        from_attributes = True

# Auth
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    farmer_id: Optional[int] = None
    name: str

class TokenData(BaseModel):
    username: Optional[str] = None
