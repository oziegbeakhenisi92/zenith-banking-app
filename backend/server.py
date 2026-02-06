from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    role: str
    token: str

class Signatory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    role: str
    avatar: str

class Account(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    company_name: str
    balance: float
    currency: str
    signatories: List[Signatory]

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    type: str
    amount: float
    description: str
    recipient: Optional[str] = None
    date: str
    status: str

class TransferRequest(BaseModel):
    recipient: str
    amount: float
    description: str

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    password_match = bcrypt.checkpw(
        credentials.password.encode('utf-8'),
        user['password'].encode('utf-8')
    )
    
    if not password_match:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = str(uuid.uuid4())
    
    return LoginResponse(
        id=user['id'],
        name=user['name'],
        email=user['email'],
        role=user['role'],
        token=token
    )

@api_router.get("/account", response_model=Account)
async def get_account():
    account = await db.accounts.find_one({}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    return account

@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions():
    transactions = await db.transactions.find({}, {"_id": 0}).sort("date", -1).to_list(100)
    return transactions

@api_router.post("/transfer", response_model=Transaction)
async def create_transfer(transfer: TransferRequest):
    account = await db.accounts.find_one({}, {"_id": 0})
    
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if account['balance'] < transfer.amount:
        raise HTTPException(status_code=400, detail="Insufficient funds")
    
    new_balance = account['balance'] - transfer.amount
    await db.accounts.update_one({}, {"$set": {"balance": new_balance}})
    
    transaction = Transaction(
        id=str(uuid.uuid4()),
        type="debit",
        amount=transfer.amount,
        description=transfer.description,
        recipient=transfer.recipient,
        date=datetime.now(timezone.utc).isoformat(),
        status="completed"
    )
    
    await db.transactions.insert_one(transaction.model_dump())
    
    return transaction

@api_router.post("/seed")
async def seed_database():
    await db.users.delete_many({})
    await db.accounts.delete_many({})
    await db.transactions.delete_many({})
    
    hashed_password = bcrypt.hashpw('password123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    users = [
        {
            "id": str(uuid.uuid4()),
            "name": "Oziegbe Akhenisi",
            "email": "oziegbe@ozzysports.com",
            "password": hashed_password,
            "role": "Signatory A"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Oseagwina Akhenisi",
            "email": "oseagwina@ozzysports.com",
            "password": hashed_password,
            "role": "Signatory B"
        }
    ]
    
    await db.users.insert_many(users)
    
    account = {
        "id": str(uuid.uuid4()),
        "company_name": "Ozzy Sports LLC",
        "balance": 200.00,
        "currency": "£",
        "signatories": [
            {
                "name": "Oziegbe Akhenisi",
                "role": "Signatory A",
                "avatar": "https://images.unsplash.com/photo-1769636929261-e913ed023c83?crop=entropy&cs=srgb&fm=jpg&q=85"
            },
            {
                "name": "Oseagwina Akhenisi",
                "role": "Signatory B",
                "avatar": "https://images.unsplash.com/photo-1762522927402-f390672558d8?crop=entropy&cs=srgb&fm=jpg&q=85"
            }
        ]
    }
    
    await db.accounts.insert_one(account)
    
    transactions = [
        {
            "id": str(uuid.uuid4()),
            "type": "credit",
            "amount": 200.00,
            "description": "Initial deposit",
            "recipient": None,
            "date": datetime.now(timezone.utc).isoformat(),
            "status": "completed"
        }
    ]
    
    await db.transactions.insert_many(transactions)
    
    return {"message": "Database seeded successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()