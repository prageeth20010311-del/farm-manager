from sqlalchemy import Column, Integer, String, Date, Numeric, Boolean, ForeignKey, Text, CheckConstraint, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class Farmer(Base):
    __tablename__ = "farmers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(Text, nullable=False)
    phone = Column(Text)
    location = Column(Text)
    district = Column(Text)
    joined_on = Column(Date, server_default=func.current_date())

    crops = relationship("FarmerCrop", back_populates="farmer")
    alerts = relationship("PriceAlert", back_populates="farmer")

class Vegetable(Base):
    __tablename__ = "vegetables"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(Text, nullable=False)
    category = Column(Text, CheckConstraint("category IN ('fruit','leafy','root')"))
    emoji = Column(Text)
    unit = Column(Text, server_default="kg")
    color = Column(Text, nullable=True)

    prices = relationship("Price", back_populates="vegetable")
    crops = relationship("FarmerCrop", back_populates="vegetable")
    alerts = relationship("PriceAlert", back_populates="vegetable")

class Market(Base):
    __tablename__ = "markets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(Text, nullable=False)
    city = Column(Text)
    district = Column(Text)

    prices = relationship("Price", back_populates="market")

class Price(Base):
    __tablename__ = "prices"

    id = Column(Integer, primary_key=True, index=True)
    vegetable_id = Column(Integer, ForeignKey("vegetables.id"))
    market_id = Column(Integer, ForeignKey("markets.id"))
    price_today = Column(Numeric(8, 2), nullable=False)
    price_yesterday = Column(Numeric(8, 2))
    recorded_on = Column(Date, nullable=False, server_default=func.current_date())

    __table_args__ = (UniqueConstraint('vegetable_id', 'market_id', 'recorded_on', name='_veg_market_date_uc'),)

    vegetable = relationship("Vegetable", back_populates="prices")
    market = relationship("Market", back_populates="prices")

class FarmerCrop(Base):
    __tablename__ = "farmer_crops"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"))
    vegetable_id = Column(Integer, ForeignKey("vegetables.id"))
    planted_on = Column(Date, nullable=False)
    total_harvest_days = Column(Integer, nullable=False)
    stage = Column(Text)
    is_active = Column(Boolean, default=True)

    farmer = relationship("Farmer", back_populates="crops")
    vegetable = relationship("Vegetable", back_populates="crops")

class PriceAlert(Base):
    __tablename__ = "price_alerts"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"))
    vegetable_id = Column(Integer, ForeignKey("vegetables.id"))
    target_price = Column(Numeric(8, 2), nullable=False)
    direction = Column(Text, server_default="above")
    is_triggered = Column(Boolean, default=False)

    farmer = relationship("Farmer", back_populates="alerts")
    vegetable = relationship("Vegetable", back_populates="alerts")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)  # 'farmer' or 'admin'
    farmer_id = Column(Integer, ForeignKey("farmers.id"), nullable=True)

    farmer = relationship("Farmer")
