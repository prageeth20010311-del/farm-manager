from sqlalchemy.orm import Session
from .database import SessionLocal, engine
from . import models
from datetime import date, timedelta
import random
from .auth import get_password_hash

def seed_db():
    db = SessionLocal()
    
    # 1. Seed Vegetables (if not exists)
    if not db.query(models.Vegetable).first():
        vegetables = [
            models.Vegetable(name='Tomato', category='fruit', emoji='🍅'),
            models.Vegetable(name='Beans', category='fruit', emoji='🫘'),
            models.Vegetable(name='Carrot', category='root', emoji='🥕'),
            models.Vegetable(name='Cabbage', category='leafy', emoji='🥬'),
            models.Vegetable(name='Brinjal', category='fruit', emoji='🍆'),
            models.Vegetable(name='Leeks', category='leafy', emoji='🧅'),
            models.Vegetable(name='Bitter Gourd', category='fruit', emoji='🥒'),
            models.Vegetable(name='Pumpkin', category='root', emoji='🎃'),
            models.Vegetable(name='Potato', category='root', emoji='🥔'),
            models.Vegetable(name='Garlic', category='root', emoji='🧄'),
        ]
        db.add_all(vegetables)
        db.commit()
        print("Vegetables seeded.")

    # 2. Seed Markets (if not exists)
    if not db.query(models.Market).first():
        markets = [
            models.Market(name='Dambulla Economic Centre', city='Dambulla', district='North Central'),
            models.Market(name='Thambuttegama DEC', city='Thambuttegama', district='North Central'),
            models.Market(name='Pettah Market', city='Colombo', district='Western'),
        ]
        db.add_all(markets)
        db.commit()
        print("Markets seeded.")

    # 3. Seed a default farmer (if not exists)
    farmer = db.query(models.Farmer).first()
    if not farmer:
        farmer = models.Farmer(name='Kamal Silva', phone='0712345678', location='Dambulla', district='Central')
        db.add(farmer)
        db.commit()
        print("Farmer seeded.")

    # 4. Seed Prices (Daily)
    vegs = db.query(models.Vegetable).all()
    mks = db.query(models.Market).all()
    
    if not db.query(models.Price).first():
        for v in vegs:
            for m in mks:
                base_price = random.randint(50, 400)
                db.add(models.Price(
                    vegetable_id=v.id,
                    market_id=m.id,
                    price_today=base_price,
                    price_yesterday=base_price - random.randint(-20, 40),
                    recorded_on=date.today()
                ))
        db.commit()
        print("Daily prices seeded.")

    # 5. Seed Farmer Crops
    if not db.query(models.FarmerCrop).first():
        db.add_all([
            models.FarmerCrop(farmer_id=farmer.id, vegetable_id=vegs[0].id, planted_on=date.today() - timedelta(days=45), total_harvest_days=90, stage="Flowering", is_active=True),
            models.FarmerCrop(farmer_id=farmer.id, vegetable_id=vegs[2].id, planted_on=date.today() - timedelta(days=20), total_harvest_days=75, stage="Root Development", is_active=True),
            models.FarmerCrop(farmer_id=farmer.id, vegetable_id=vegs[3].id, planted_on=date.today() - timedelta(days=10), total_harvest_days=60, stage="Vegetative", is_active=True),
        ])
        db.commit()
        print("Farmer crops seeded.")

    # 6. Seed Price Alerts
    if not db.query(models.PriceAlert).first():
        db.add_all([
            models.PriceAlert(farmer_id=farmer.id, vegetable_id=vegs[0].id, target_price=200, direction="above", is_triggered=False),
            models.PriceAlert(farmer_id=farmer.id, vegetable_id=vegs[1].id, target_price=150, direction="below", is_triggered=False),
        ])
        db.commit()
        print("Price alerts seeded.")

    # 7. Seed Users
    if not db.query(models.User).first():
        db.add_all([
            models.User(
                username='kamal',
                hashed_password=get_password_hash('farmer123'),
                role='farmer',
                farmer_id=farmer.id
            ),
            models.User(
                username='admin',
                hashed_password=get_password_hash('admin123'),
                role='admin',
                farmer_id=None
            ),
        ])
        db.commit()
        print("Users seeded.")

    db.close()

if __name__ == "__main__":
    models.Base.metadata.create_all(bind=engine)
    seed_db()
