from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, UploadFile, File
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import httpx
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'localbuddy_secret')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 168  # 7 days

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: EmailStr
    name: str
    picture: Optional[str] = None

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    user_type: str = "customer"  # "customer" or "vendor"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    user_id: str
    user_type: str = "customer"
    created_at: datetime

class VendorProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    vendor_id: str
    user_id: str
    shop_name: str
    description: Optional[str] = None
    cuisine_type: List[str] = []
    price_range: str = "$"  # $, $$, $$$
    address: str
    latitude: float
    longitude: float
    phone: Optional[str] = None
    images: List[str] = []
    rating: float = 0.0
    review_count: int = 0
    is_active: bool = True
    created_at: datetime
    updated_at: datetime

class VendorCreate(BaseModel):
    shop_name: str
    description: Optional[str] = None
    cuisine_type: List[str] = []
    price_range: str = "$"
    address: str
    latitude: float
    longitude: float
    phone: Optional[str] = None

class VendorUpdate(BaseModel):
    shop_name: Optional[str] = None
    description: Optional[str] = None
    cuisine_type: Optional[List[str]] = None
    price_range: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    review_id: str
    vendor_id: str
    user_id: str
    user_name: str
    rating: int  # 1-5
    comment: str
    created_at: datetime

class ReviewCreate(BaseModel):
    vendor_id: str
    rating: int = Field(..., ge=1, le=5)
    comment: str

class FavoriteVendor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    favorite_id: str
    user_id: str
    vendor_id: str
    created_at: datetime

class ImageEnhanceRequest(BaseModel):
    image_base64: str
    enhancement_prompt: Optional[str] = "Enhance this food vendor shop image to look more professional and appetizing. Improve lighting, colors, and overall appeal while keeping the authentic street food atmosphere."

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str, email: str, user_type: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "user_type": user_type,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    # Check cookie first
    session_token = request.cookies.get("session_token")
    
    # Then check Authorization header
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Check if it's a JWT token (for email/password auth)
    try:
        payload = jwt.decode(session_token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"user_id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        pass  # Not a JWT token, check session
    
    # Check session token (for Google OAuth)
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": hash_password(user_data.password),
        "user_type": user_data.user_type,
        "picture": None,
        "created_at": now.isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_jwt_token(user_id, user_data.email, user_data.user_type)
    
    return {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "user_type": user_data.user_type,
        "token": token
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(user["user_id"], user["email"], user.get("user_type", "customer"))
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=JWT_EXPIRATION_HOURS * 3600
    )
    
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user["name"],
        "user_type": user.get("user_type", "customer"),
        "picture": user.get("picture"),
        "token": token
    }

@api_router.post("/auth/google-session")
async def process_google_session(request: Request, response: Response):
    """Process Google OAuth session_id and create user session"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Fetch user data from Emergent Auth
    async with httpx.AsyncClient() as client:
        auth_response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
    
    if auth_response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    
    auth_data = auth_response.json()
    email = auth_data.get("email")
    name = auth_data.get("name")
    picture = auth_data.get("picture")
    emergent_session_token = auth_data.get("session_token")
    
    # Find or create user
    user = await db.users.find_one({"email": email}, {"_id": 0})
    now = datetime.now(timezone.utc)
    
    if not user:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "user_type": "customer",
            "created_at": now.isoformat()
        }
        await db.users.insert_one(user)
    else:
        user_id = user["user_id"]
        # Update picture if changed
        if picture and picture != user.get("picture"):
            await db.users.update_one({"user_id": user_id}, {"$set": {"picture": picture}})
            user["picture"] = picture
    
    # Create session
    session_token = f"sess_{uuid.uuid4().hex}"
    expires_at = now + timedelta(days=7)
    
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": now.isoformat()
    })
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 3600
    )
    
    return {
        "user_id": user_id,
        "email": email,
        "name": name,
        "picture": picture,
        "user_type": user.get("user_type", "customer"),
        "session_token": session_token
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user["name"],
        "picture": user.get("picture"),
        "user_type": user.get("user_type", "customer")
    }

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.put("/auth/user-type")
async def update_user_type(request: Request):
    """Update user type (customer to vendor or vice versa)"""
    user = await get_current_user(request)
    body = await request.json()
    new_type = body.get("user_type")
    
    if new_type not in ["customer", "vendor"]:
        raise HTTPException(status_code=400, detail="Invalid user type")
    
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"user_type": new_type}}
    )
    
    return {"message": "User type updated", "user_type": new_type}

# ==================== VENDOR ROUTES ====================

@api_router.post("/vendors", response_model=dict, status_code=201)
async def create_vendor(vendor_data: VendorCreate, request: Request):
    user = await get_current_user(request)
    
    # Check if user already has a vendor profile
    existing = await db.vendors.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Vendor profile already exists")
    
    vendor_id = f"vendor_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    vendor_doc = {
        "vendor_id": vendor_id,
        "user_id": user["user_id"],
        "shop_name": vendor_data.shop_name,
        "description": vendor_data.description,
        "cuisine_type": vendor_data.cuisine_type,
        "price_range": vendor_data.price_range,
        "address": vendor_data.address,
        "latitude": vendor_data.latitude,
        "longitude": vendor_data.longitude,
        "phone": vendor_data.phone,
        "images": [],
        "rating": 0.0,
        "review_count": 0,
        "is_active": True,
        "created_at": now.isoformat(),
        "updated_at": now.isoformat()
    }
    
    await db.vendors.insert_one(vendor_doc)
    
    # Update user type to vendor
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"user_type": "vendor"}}
    )
    
    if "_id" in vendor_doc:
        del vendor_doc["_id"]
    return vendor_doc

@api_router.get("/vendors")
async def list_vendors(
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius: float = 10.0,  # km
    cuisine: Optional[str] = None,
    price_range: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 50
):
    query = {"is_active": True}
    
    if cuisine:
        query["cuisine_type"] = {"$in": [cuisine]}
    
    if price_range:
        query["price_range"] = price_range
    
    if search:
        query["$or"] = [
            {"shop_name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"cuisine_type": {"$in": [search]}}
        ]
    
    vendors = await db.vendors.find(query, {"_id": 0}).limit(limit).to_list(limit)
    
    # If location provided, filter by distance
    if lat is not None and lng is not None:
        filtered = []
        for v in vendors:
            dist = haversine_distance(lat, lng, v["latitude"], v["longitude"])
            if dist <= radius:
                v["distance"] = round(dist, 2)
                filtered.append(v)
        vendors = sorted(filtered, key=lambda x: x["distance"])
    
    return vendors

@api_router.get("/vendors/{vendor_id}")
async def get_vendor(vendor_id: str):
    vendor = await db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return vendor

@api_router.get("/vendors/user/me")
async def get_my_vendor(request: Request):
    user = await get_current_user(request)
    vendor = await db.vendors.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="No vendor profile found")
    return vendor

@api_router.put("/vendors/{vendor_id}")
async def update_vendor(vendor_id: str, vendor_data: VendorUpdate, request: Request):
    user = await get_current_user(request)
    
    vendor = await db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    if vendor["user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = {k: v for k, v in vendor_data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.vendors.update_one({"vendor_id": vendor_id}, {"$set": update_data})
    
    updated = await db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})
    return updated

@api_router.post("/vendors/{vendor_id}/images")
async def add_vendor_image(vendor_id: str, request: Request):
    user = await get_current_user(request)
    body = await request.json()
    image_url = body.get("image_url")
    
    if not image_url:
        raise HTTPException(status_code=400, detail="image_url required")
    
    vendor = await db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    if vendor["user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.vendors.update_one(
        {"vendor_id": vendor_id},
        {"$push": {"images": image_url}, "$set": {"updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Image added", "image_url": image_url}

# ==================== REVIEWS ROUTES ====================

@api_router.post("/reviews")
async def create_review(review_data: ReviewCreate, request: Request):
    user = await get_current_user(request)
    
    # Check vendor exists
    vendor = await db.vendors.find_one({"vendor_id": review_data.vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    # Check if user already reviewed
    existing = await db.reviews.find_one({
        "vendor_id": review_data.vendor_id,
        "user_id": user["user_id"]
    }, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="You already reviewed this vendor")
    
    review_id = f"review_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    review_doc = {
        "review_id": review_id,
        "vendor_id": review_data.vendor_id,
        "user_id": user["user_id"],
        "user_name": user["name"],
        "rating": review_data.rating,
        "comment": review_data.comment,
        "created_at": now.isoformat()
    }
    
    await db.reviews.insert_one(review_doc)
    
    # Update vendor rating
    all_reviews = await db.reviews.find({"vendor_id": review_data.vendor_id}, {"_id": 0}).to_list(1000)
    avg_rating = sum(r["rating"] for r in all_reviews) / len(all_reviews)
    
    await db.vendors.update_one(
        {"vendor_id": review_data.vendor_id},
        {"$set": {"rating": round(avg_rating, 1), "review_count": len(all_reviews)}}
    )
    
    return {"message": "Review created", "review_id": review_id}

@api_router.get("/reviews/vendor/{vendor_id}")
async def get_vendor_reviews(vendor_id: str, limit: int = 50):
    reviews = await db.reviews.find({"vendor_id": vendor_id}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return reviews

@api_router.get("/reviews/user/me")
async def get_my_reviews(request: Request):
    user = await get_current_user(request)
    reviews = await db.reviews.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return reviews

# ==================== FAVORITES ROUTES ====================

@api_router.post("/favorites/{vendor_id}")
async def add_favorite(vendor_id: str, request: Request):
    user = await get_current_user(request)
    
    # Check vendor exists
    vendor = await db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    # Check if already favorited
    existing = await db.favorites.find_one({
        "vendor_id": vendor_id,
        "user_id": user["user_id"]
    }, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Already in favorites")
    
    favorite_id = f"fav_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc)
    
    await db.favorites.insert_one({
        "favorite_id": favorite_id,
        "user_id": user["user_id"],
        "vendor_id": vendor_id,
        "created_at": now.isoformat()
    })
    
    return {"message": "Added to favorites", "favorite_id": favorite_id}

@api_router.delete("/favorites/{vendor_id}")
async def remove_favorite(vendor_id: str, request: Request):
    user = await get_current_user(request)
    
    result = await db.favorites.delete_one({
        "vendor_id": vendor_id,
        "user_id": user["user_id"]
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    return {"message": "Removed from favorites"}

@api_router.get("/favorites")
async def get_favorites(request: Request):
    user = await get_current_user(request)
    
    favorites = await db.favorites.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(100)
    vendor_ids = [f["vendor_id"] for f in favorites]
    
    vendors = await db.vendors.find({"vendor_id": {"$in": vendor_ids}}, {"_id": 0}).to_list(100)
    
    return vendors

# ==================== IMAGE ENHANCEMENT ====================

@api_router.post("/enhance-image")
async def enhance_image(enhance_data: ImageEnhanceRequest, request: Request):
    """Enhance vendor shop image using AI"""
    user = await get_current_user(request)
    
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="Image enhancement not configured")
    
    try:
        from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
        
        image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)
        
        # Generate enhanced image based on description
        # Since we can't edit images directly, we generate a new one based on the concept
        prompt = f"""Create a professional, appetizing photo of a street food vendor stall.
        {enhance_data.enhancement_prompt}
        Make it look inviting, well-lit, and authentic. Show delicious food and a welcoming atmosphere.
        Style: Professional food photography, warm lighting, vibrant colors."""
        
        images = await image_gen.generate_images(
            prompt=prompt,
            model="gpt-image-1",
            number_of_images=1
        )
        
        if images and len(images) > 0:
            image_base64 = base64.b64encode(images[0]).decode('utf-8')
            return {"enhanced_image": f"data:image/png;base64,{image_base64}"}
        else:
            raise HTTPException(status_code=500, detail="No image was generated")
            
    except Exception as e:
        logger.error(f"Image enhancement error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Image enhancement failed: {str(e)}")

# ==================== UTILITY FUNCTIONS ====================

import math

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points in km"""
    R = 6371  # Earth's radius in km
    
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    
    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c

# ==================== ADMIN ====================

ADMIN_EMAIL = "paspuletivenkatasai@gmail.com"
ADMIN_PHONE = "7995781862"
ADMIN_PASSWORD_HASH = hash_password("Venkatasai@123")

class AdminLogin(BaseModel):
    email: EmailStr
    password: str
    phone: str

def create_admin_token(email: str) -> str:
    payload = {
        "email": email,
        "role": "admin",
        "exp": datetime.now(timezone.utc) + timedelta(hours=24)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_admin_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Not an admin")
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/admin/login")
async def admin_login(creds: AdminLogin):
    if creds.email != ADMIN_EMAIL:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    if creds.phone != ADMIN_PHONE:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    if not verify_password(creds.password, ADMIN_PASSWORD_HASH):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    token = create_admin_token(creds.email)
    return {"token": token, "email": creds.email, "role": "admin"}

@api_router.get("/admin/dashboard")
async def admin_dashboard(request: Request):
    await get_admin_user(request)
    
    customers = await db.users.find({"user_type": {"$ne": "vendor"}}, {"_id": 0}).to_list(1000)
    vendors_users = await db.users.find({"user_type": "vendor"}, {"_id": 0}).to_list(1000)
    vendor_profiles = await db.vendors.find({}, {"_id": 0}).to_list(1000)
    
    vendor_map = {v["user_id"]: v for v in vendor_profiles}
    
    customer_list = []
    for c in customers:
        customer_list.append({
            "user_id": c.get("user_id"),
            "name": c.get("name"),
            "email": c.get("email"),
            "registered_at": c.get("created_at"),
            "picture": c.get("picture")
        })
    
    vendor_list = []
    for v in vendors_users:
        profile = vendor_map.get(v["user_id"], {})
        vendor_list.append({
            "user_id": v.get("user_id"),
            "name": v.get("name"),
            "email": v.get("email"),
            "registered_at": v.get("created_at"),
            "phone": profile.get("phone"),
            "shop_name": profile.get("shop_name"),
            "address": profile.get("address"),
            "is_active": profile.get("is_active", False)
        })
    
    return {
        "customer_count": len(customer_list),
        "vendor_count": len(vendor_list),
        "customers": customer_list,
        "vendors": vendor_list
    }

# ==================== ROOT ROUTE ====================

@api_router.get("/")
async def root():
    return {"message": "LocalBuddy API - Find affordable food near you!"}

@api_router.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
