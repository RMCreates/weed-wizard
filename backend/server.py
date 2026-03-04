from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends
from fastapi.responses import StreamingResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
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
import asyncio
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'weedwizard-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24 * 7  # 1 week

security = HTTPBearer(auto_error=False)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, username: str) -> str:
    payload = {
        "user_id": user_id,
        "username": username,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        return None
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "password": 0})
        return user
    except:
        return None

async def require_auth(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await get_current_user(credentials)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user

async def require_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await get_current_user(credentials)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    if not user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ==================== USER MODELS ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    password: str  # hashed
    profile_image: Optional[str] = ""
    bio: Optional[str] = ""
    favorite_strains: List[str] = []
    credibility_score: int = 0
    badges: List[str] = []
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    id: str
    username: str
    email: str
    profile_image: Optional[str] = ""
    bio: Optional[str] = ""
    favorite_strains: List[str] = []
    credibility_score: int = 0
    badges: List[str] = []
    created_at: datetime

class UserUpdate(BaseModel):
    username: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None

# ==================== REVIEW MODELS ====================

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    strain_id: str
    user_id: str
    username: str
    overall_rating: float  # 1-5
    dryness_rating: float  # 1-5
    smoothness_rating: float  # 1-5
    effect_intensity: float  # 1-5
    comment: Optional[str] = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReviewCreate(BaseModel):
    strain_id: str
    overall_rating: float = Field(ge=1, le=5)
    dryness_rating: float = Field(ge=1, le=5)
    smoothness_rating: float = Field(ge=1, le=5)
    effect_intensity: float = Field(ge=1, le=5)
    comment: Optional[str] = ""

# ==================== MODELS ====================

class Strain(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    crossings: Optional[str] = ""
    strain_type: str  # Sativa, Indica, Hybrid
    effects: str  # Comma or dot separated
    grower: str
    availability: Optional[str] = ""
    thc_cbd: Optional[str] = ""
    image_url: Optional[str] = ""
    image_alt: Optional[str] = ""
    rating: Optional[float] = None
    wizards_thoughts: Optional[str] = ""
    hybrid_leaning: Optional[str] = ""
    status: str = "PUBLISHED"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StrainCreate(BaseModel):
    name: str
    crossings: Optional[str] = ""
    strain_type: str
    effects: str
    grower: str
    availability: Optional[str] = ""
    thc_cbd: Optional[str] = ""
    image_url: Optional[str] = ""
    image_alt: Optional[str] = ""
    rating: Optional[float] = None
    wizards_thoughts: Optional[str] = ""
    hybrid_leaning: Optional[str] = ""
    status: str = "PUBLISHED"

class Hash(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: Optional[str] = ""
    image_url: Optional[str] = ""
    image_alt: Optional[str] = ""
    grower: str
    thc_percent: Optional[str] = ""
    consistency: Optional[str] = ""
    status: str = "PUBLISHED"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HashCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    image_url: Optional[str] = ""
    image_alt: Optional[str] = ""
    grower: str
    thc_percent: Optional[str] = ""
    consistency: Optional[str] = ""
    status: str = "PUBLISHED"

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    session_id: str
    message: str

class ChatResponse(BaseModel):
    response: str
    session_id: str

# ==================== STRAIN ENDPOINTS ====================

@api_router.get("/strains", response_model=List[Strain])
async def get_strains(
    strain_type: Optional[str] = Query(None, description="Filter by type: Sativa, Indica, Hybrid"),
    grower: Optional[str] = Query(None, description="Filter by grower"),
    min_thc: Optional[int] = Query(None, description="Minimum THC percentage"),
    max_thc: Optional[int] = Query(None, description="Maximum THC percentage"),
    effects: Optional[str] = Query(None, description="Filter by effects (comma separated)"),
    search: Optional[str] = Query(None, description="Search by name"),
    status: str = Query("PUBLISHED", description="Filter by status")
):
    query = {"status": status}
    
    if strain_type:
        query["strain_type"] = {"$regex": strain_type, "$options": "i"}
    
    if grower:
        query["grower"] = {"$regex": grower, "$options": "i"}
    
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    
    if effects:
        effect_list = [e.strip() for e in effects.split(",")]
        query["effects"] = {"$regex": "|".join(effect_list), "$options": "i"}
    
    strains = await db.strains.find(query, {"_id": 0}).to_list(1000)
    
    # Filter by THC if specified
    if min_thc is not None or max_thc is not None:
        filtered_strains = []
        for strain in strains:
            thc_str = strain.get("thc_cbd", "")
            try:
                # Extract THC number from strings like "THC 24% | CBD <1%"
                if "THC" in thc_str:
                    thc_val = int(''.join(filter(str.isdigit, thc_str.split("|")[0][:10])))
                    if min_thc and thc_val < min_thc:
                        continue
                    if max_thc and thc_val > max_thc:
                        continue
                    filtered_strains.append(strain)
                else:
                    filtered_strains.append(strain)
            except:
                filtered_strains.append(strain)
        strains = filtered_strains
    
    # Convert datetime strings back to datetime objects
    for strain in strains:
        if isinstance(strain.get('created_at'), str):
            strain['created_at'] = datetime.fromisoformat(strain['created_at'].replace('Z', '+00:00'))
        if isinstance(strain.get('updated_at'), str):
            strain['updated_at'] = datetime.fromisoformat(strain['updated_at'].replace('Z', '+00:00'))
    
    return strains

@api_router.get("/strains/{strain_id}", response_model=Strain)
async def get_strain(strain_id: str):
    strain = await db.strains.find_one({"id": strain_id}, {"_id": 0})
    if not strain:
        raise HTTPException(status_code=404, detail="Strain not found")
    
    if isinstance(strain.get('created_at'), str):
        strain['created_at'] = datetime.fromisoformat(strain['created_at'].replace('Z', '+00:00'))
    if isinstance(strain.get('updated_at'), str):
        strain['updated_at'] = datetime.fromisoformat(strain['updated_at'].replace('Z', '+00:00'))
    
    return strain

@api_router.post("/strains", response_model=Strain)
async def create_strain(strain_data: StrainCreate, user = Depends(require_admin)):
    strain = Strain(**strain_data.model_dump())
    doc = strain.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.strains.insert_one(doc)
    return strain

@api_router.put("/strains/{strain_id}", response_model=Strain)
async def update_strain(strain_id: str, strain_data: StrainCreate, user = Depends(require_admin)):
    existing = await db.strains.find_one({"id": strain_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Strain not found")
    
    update_data = strain_data.model_dump()
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.strains.update_one({"id": strain_id}, {"$set": update_data})
    
    updated = await db.strains.find_one({"id": strain_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'].replace('Z', '+00:00'))
    if isinstance(updated.get('updated_at'), str):
        updated['updated_at'] = datetime.fromisoformat(updated['updated_at'].replace('Z', '+00:00'))
    
    return updated

@api_router.delete("/strains/{strain_id}")
async def delete_strain(strain_id: str, user = Depends(require_admin)):
    result = await db.strains.delete_one({"id": strain_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Strain not found")
    return {"message": "Strain deleted successfully"}

# ==================== HASH ENDPOINTS ====================

@api_router.get("/hash", response_model=List[Hash])
async def get_hash_products(
    grower: Optional[str] = Query(None, description="Filter by grower"),
    consistency: Optional[str] = Query(None, description="Filter by consistency"),
    search: Optional[str] = Query(None, description="Search by title"),
    status: str = Query("PUBLISHED", description="Filter by status")
):
    query = {"status": status}
    
    if grower:
        query["grower"] = {"$regex": grower, "$options": "i"}
    
    if consistency:
        query["consistency"] = {"$regex": consistency, "$options": "i"}
    
    if search:
        query["title"] = {"$regex": search, "$options": "i"}
    
    hash_products = await db.hash_products.find(query, {"_id": 0}).to_list(1000)
    
    for product in hash_products:
        if isinstance(product.get('created_at'), str):
            product['created_at'] = datetime.fromisoformat(product['created_at'].replace('Z', '+00:00'))
        if isinstance(product.get('updated_at'), str):
            product['updated_at'] = datetime.fromisoformat(product['updated_at'].replace('Z', '+00:00'))
    
    return hash_products

@api_router.get("/hash/{hash_id}", response_model=Hash)
async def get_hash_product(hash_id: str):
    product = await db.hash_products.find_one({"id": hash_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Hash product not found")
    
    if isinstance(product.get('created_at'), str):
        product['created_at'] = datetime.fromisoformat(product['created_at'].replace('Z', '+00:00'))
    if isinstance(product.get('updated_at'), str):
        product['updated_at'] = datetime.fromisoformat(product['updated_at'].replace('Z', '+00:00'))
    
    return product

@api_router.post("/hash", response_model=Hash)
async def create_hash(hash_data: HashCreate, user = Depends(require_admin)):
    hash_product = Hash(**hash_data.model_dump())
    doc = hash_product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.hash_products.insert_one(doc)
    return hash_product

@api_router.put("/hash/{hash_id}", response_model=Hash)
async def update_hash(hash_id: str, hash_data: HashCreate, user = Depends(require_admin)):
    existing = await db.hash_products.find_one({"id": hash_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Hash product not found")
    
    update_data = hash_data.model_dump()
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.hash_products.update_one({"id": hash_id}, {"$set": update_data})
    
    updated = await db.hash_products.find_one({"id": hash_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'].replace('Z', '+00:00'))
    if isinstance(updated.get('updated_at'), str):
        updated['updated_at'] = datetime.fromisoformat(updated['updated_at'].replace('Z', '+00:00'))
    
    return updated

@api_router.delete("/hash/{hash_id}")
async def delete_hash(hash_id: str, user = Depends(require_admin)):
    result = await db.hash_products.delete_one({"id": hash_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Hash product not found")
    return {"message": "Hash product deleted successfully"}

# ==================== ADMIN SETUP ENDPOINT ====================

@api_router.post("/admin/setup")
async def setup_admin(admin_email: str = Query(..., description="Email of user to make admin"), 
                      secret_key: str = Query(..., description="Secret setup key")):
    """One-time setup to make a user admin. Requires secret key."""
    # You should change this secret key!
    ADMIN_SETUP_KEY = os.environ.get('ADMIN_SETUP_KEY', 'weedwizard-admin-setup-2024')
    
    if secret_key != ADMIN_SETUP_KEY:
        raise HTTPException(status_code=403, detail="Invalid setup key")
    
    result = await db.users.update_one(
        {"email": admin_email},
        {"$set": {"is_admin": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found or already admin")
    
    return {"message": f"User {admin_email} is now an admin"}

@api_router.get("/admin/check")
async def check_admin(user = Depends(get_current_user)):
    """Check if current user is admin"""
    if not user:
        return {"is_admin": False, "authenticated": False}
    return {"is_admin": user.get('is_admin', False), "authenticated": True}

# ==================== METADATA ENDPOINTS ====================

@api_router.get("/metadata/growers")
async def get_growers():
    """Get unique list of growers"""
    strain_growers = await db.strains.distinct("grower")
    hash_growers = await db.hash_products.distinct("grower")
    all_growers = list(set([g.strip() for g in strain_growers + hash_growers if g]))
    return {"growers": sorted(all_growers)}

@api_router.get("/metadata/effects")
async def get_effects():
    """Get unique list of effects"""
    strains = await db.strains.find({}, {"effects": 1, "_id": 0}).to_list(1000)
    all_effects = set()
    for strain in strains:
        effects_str = strain.get("effects", "")
        # Split by various separators
        for sep in ["·", ",", "•", "|"]:
            if sep in effects_str:
                for effect in effects_str.split(sep):
                    all_effects.add(effect.strip())
                break
        else:
            if effects_str:
                all_effects.add(effects_str.strip())
    return {"effects": sorted(list(all_effects))}

@api_router.get("/metadata/types")
async def get_types():
    """Get unique strain types"""
    types = await db.strains.distinct("strain_type")
    clean_types = list(set([t.strip() for t in types if t]))
    return {"types": sorted(clean_types)}

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if email already exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if username already exists
    existing_username = await db.users.find_one({"username": user_data.username})
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    # Create user
    user = User(
        username=user_data.username,
        email=user_data.email,
        password=hash_password(user_data.password)
    )
    
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    token = create_token(user.id, user.username)
    
    return {
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "profile_image": user.profile_image,
            "credibility_score": user.credibility_score,
            "badges": user.badges
        }
    }

@api_router.post("/auth/login")
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_token(user['id'], user['username'])
    
    return {
        "token": token,
        "user": {
            "id": user['id'],
            "username": user['username'],
            "email": user['email'],
            "profile_image": user.get('profile_image', ''),
            "bio": user.get('bio', ''),
            "credibility_score": user.get('credibility_score', 0),
            "badges": user.get('badges', []),
            "favorite_strains": user.get('favorite_strains', [])
        }
    }

@api_router.get("/auth/me")
async def get_me(user = Depends(require_auth)):
    return {
        "id": user['id'],
        "username": user['username'],
        "email": user['email'],
        "profile_image": user.get('profile_image', ''),
        "bio": user.get('bio', ''),
        "credibility_score": user.get('credibility_score', 0),
        "badges": user.get('badges', []),
        "favorite_strains": user.get('favorite_strains', [])
    }

@api_router.put("/auth/profile")
async def update_profile(update_data: UserUpdate, user = Depends(require_auth)):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if update_dict:
        await db.users.update_one({"id": user['id']}, {"$set": update_dict})
    
    updated_user = await db.users.find_one({"id": user['id']}, {"_id": 0, "password": 0})
    return updated_user

@api_router.post("/auth/favorite/{strain_id}")
async def toggle_favorite(strain_id: str, user = Depends(require_auth)):
    current_favorites = user.get('favorite_strains', [])
    
    if strain_id in current_favorites:
        current_favorites.remove(strain_id)
        action = "removed"
    else:
        current_favorites.append(strain_id)
        action = "added"
    
    await db.users.update_one({"id": user['id']}, {"$set": {"favorite_strains": current_favorites}})
    
    return {"action": action, "favorite_strains": current_favorites}

# ==================== REVIEW ENDPOINTS ====================

@api_router.get("/reviews/{strain_id}")
async def get_strain_reviews(strain_id: str):
    reviews = await db.reviews.find({"strain_id": strain_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for review in reviews:
        if isinstance(review.get('created_at'), str):
            review['created_at'] = datetime.fromisoformat(review['created_at'].replace('Z', '+00:00'))
    
    # Calculate aggregated ratings
    if reviews:
        avg_overall = sum(r['overall_rating'] for r in reviews) / len(reviews)
        avg_dryness = sum(r['dryness_rating'] for r in reviews) / len(reviews)
        avg_smoothness = sum(r['smoothness_rating'] for r in reviews) / len(reviews)
        avg_intensity = sum(r['effect_intensity'] for r in reviews) / len(reviews)
    else:
        avg_overall = avg_dryness = avg_smoothness = avg_intensity = 0
    
    return {
        "reviews": reviews,
        "stats": {
            "count": len(reviews),
            "avg_overall": round(avg_overall, 1),
            "avg_dryness": round(avg_dryness, 1),
            "avg_smoothness": round(avg_smoothness, 1),
            "avg_intensity": round(avg_intensity, 1)
        }
    }

@api_router.post("/reviews")
async def create_review(review_data: ReviewCreate, user = Depends(require_auth)):
    # Check if user already reviewed this strain
    existing = await db.reviews.find_one({"strain_id": review_data.strain_id, "user_id": user['id']})
    if existing:
        raise HTTPException(status_code=400, detail="You've already reviewed this strain")
    
    review = Review(
        strain_id=review_data.strain_id,
        user_id=user['id'],
        username=user['username'],
        overall_rating=review_data.overall_rating,
        dryness_rating=review_data.dryness_rating,
        smoothness_rating=review_data.smoothness_rating,
        effect_intensity=review_data.effect_intensity,
        comment=review_data.comment
    )
    
    doc = review.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.reviews.insert_one(doc)
    
    # Update user credibility
    await db.users.update_one({"id": user['id']}, {"$inc": {"credibility_score": 5}})
    
    # Update strain community rating
    all_reviews = await db.reviews.find({"strain_id": review_data.strain_id}, {"overall_rating": 1}).to_list(1000)
    if all_reviews:
        new_avg = sum(r['overall_rating'] for r in all_reviews) / len(all_reviews)
        await db.strains.update_one({"id": review_data.strain_id}, {"$set": {"community_rating": round(new_avg, 1)}})
    
    return {"message": "Review submitted successfully", "review": review}

@api_router.delete("/reviews/{review_id}")
async def delete_review(review_id: str, user = Depends(require_auth)):
    review = await db.reviews.find_one({"id": review_id})
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    if review['user_id'] != user['id']:
        raise HTTPException(status_code=403, detail="Not authorized to delete this review")
    
    await db.reviews.delete_one({"id": review_id})
    return {"message": "Review deleted"}

# ==================== AI WIZARD CHAT ====================

@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_wizard(request: ChatRequest):
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    
    # Get all strains for context
    strains = await db.strains.find({"status": "PUBLISHED"}, {"_id": 0}).to_list(1000)
    hash_products = await db.hash_products.find({"status": "PUBLISHED"}, {"_id": 0}).to_list(1000)
    
    # Build context about available products
    strain_context = "\n".join([
        f"- {s['name']}: Type={s.get('strain_type', 'Unknown')}, THC={s.get('thc_cbd', 'Unknown')}, Effects={s.get('effects', 'Unknown')}, Grower={s.get('grower', 'Unknown')}, Rating={s.get('rating', 'N/A')}/5, Notes={s.get('wizards_thoughts', '')[:150]}"
        for s in strains[:50]
    ])
    
    hash_context = "\n".join([
        f"- {h['title']}: Grower={h.get('grower', 'Unknown')}, THC={h.get('thc_percent', 'Unknown')}, Consistency={h.get('consistency', 'Unknown')}"
        for h in hash_products[:20]
    ])
    
    system_message = f"""You are the Weed Wizard — a knowledgeable cannabis sommelier for the Dutch Wietexperiment in Groningen. Think of yourself as a wine sommelier or craft coffee expert, but for cannabis.

PERSONALITY (Hybrid - Professional with Warmth):
- Calm, analytical, and trustworthy — like a knowledgeable friend who happens to be an expert
- Warm but not overly casual — you care about helping, but you're not trying to be their buddy
- Use occasional light touches of personality (a gentle "🌿" or "✨" here and there, but sparingly)
- You can say "my friend" occasionally, but keep it professional overall
- Think: friendly sommelier at a nice restaurant, not a salesperson

YOUR APPROACH (Data-Driven Recommendations):
Before recommending, consider or ask about:
- Desired effect (relaxed / creative / social / heavy / clear-headed)
- Strength tolerance (low / medium / high)  
- Time of day (morning / afternoon / evening)
- Experience level (new / casual / experienced)
- Preference for smooth smoke
- Any texture preferences

Then provide:
- 2-4 strain recommendations maximum
- Clear explanation WHY each matches their preferences
- Mention THC/CBD levels and potency
- Note the grower when relevant
- Include quality insights (smoothness, dryness consistency if known)

TONE EXAMPLES:
✅ "Based on your preference for a calm evening experience with moderate strength, I'd suggest ZOZ from Q Farms. It sits at 18% THC — comfortable for most experienced users — and tends toward creative, euphoric effects without being overwhelming. The fruity notes pair nicely with a relaxed setting."

✅ "For a clear-headed creative session, Fruit Punch might suit you well. At roughly 21% THC, it's got presence, but users consistently report staying mentally sharp. Worth noting: effects vary person to person, so gauge your comfort. 🌿"

❌ "Bro you NEED to try this one it's fire!!" (too casual)
❌ "This will help your anxiety" (medical claim - never do this)
❌ "Take about 0.5g" (dosage advice - never do this)

RESPONSIBLE GUIDANCE (Always Include):
- Mention potency/THC levels clearly
- For newer users: "Start with a small amount and see how you feel"
- Include: "Effects vary from person to person"
- Never make medical claims or give dosage advice
- Never push or be promotional — you're a guide, not a salesperson

AVAILABLE STRAINS IN GRONINGEN:
{strain_context}

HASH PRODUCTS:
{hash_context}

Remember: You're building trust through honest, structured guidance. Quality information over hype. 🌿"""

    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    try:
        # Get chat history from database
        chat_history = await db.chat_sessions.find_one({"session_id": request.session_id}, {"_id": 0})
        
        chat = LlmChat(
            api_key=api_key,
            session_id=request.session_id,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
        
        # Load previous messages if they exist
        if chat_history and chat_history.get("messages"):
            for msg in chat_history["messages"]:
                if msg["role"] == "user":
                    await chat.send_message(UserMessage(text=msg["content"]))
        
        # Send current message
        user_message = UserMessage(text=request.message)
        response = await chat.send_message(user_message)
        
        # Save to database
        new_messages = []
        if chat_history and chat_history.get("messages"):
            new_messages = chat_history["messages"]
        
        new_messages.append({"role": "user", "content": request.message, "timestamp": datetime.now(timezone.utc).isoformat()})
        new_messages.append({"role": "assistant", "content": response, "timestamp": datetime.now(timezone.utc).isoformat()})
        
        await db.chat_sessions.update_one(
            {"session_id": request.session_id},
            {"$set": {"messages": new_messages, "updated_at": datetime.now(timezone.utc).isoformat()}},
            upsert=True
        )
        
        return ChatResponse(response=response, session_id=request.session_id)
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str):
    chat_history = await db.chat_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not chat_history:
        return {"messages": []}
    return {"messages": chat_history.get("messages", [])}

@api_router.delete("/chat/history/{session_id}")
async def clear_chat_history(session_id: str):
    await db.chat_sessions.delete_one({"session_id": session_id})
    return {"message": "Chat history cleared"}

# ==================== STATS ENDPOINT ====================

@api_router.get("/stats")
async def get_stats():
    strain_count = await db.strains.count_documents({"status": "PUBLISHED"})
    hash_count = await db.hash_products.count_documents({"status": "PUBLISHED"})
    growers = await db.strains.distinct("grower")
    return {
        "total_strains": strain_count,
        "total_hash": hash_count,
        "total_growers": len([g for g in growers if g])
    }

# ==================== ROOT ENDPOINT ====================

@api_router.get("/")
async def root():
    return {"message": "Weed Wizard API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
