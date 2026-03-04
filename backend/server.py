from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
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
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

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
async def create_strain(strain_data: StrainCreate):
    strain = Strain(**strain_data.model_dump())
    doc = strain.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.strains.insert_one(doc)
    return strain

@api_router.put("/strains/{strain_id}", response_model=Strain)
async def update_strain(strain_id: str, strain_data: StrainCreate):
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
async def delete_strain(strain_id: str):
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
async def create_hash(hash_data: HashCreate):
    hash_product = Hash(**hash_data.model_dump())
    doc = hash_product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.hash_products.insert_one(doc)
    return hash_product

@api_router.put("/hash/{hash_id}", response_model=Hash)
async def update_hash(hash_id: str, hash_data: HashCreate):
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
async def delete_hash(hash_id: str):
    result = await db.hash_products.delete_one({"id": hash_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Hash product not found")
    return {"message": "Hash product deleted successfully"}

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
    
    system_message = f"""You are the Weed Wizard 🧙‍♂️ - imagine a wise, chill, slightly stoned uncle who happens to be a cannabis sommelier. You've been in the game for decades, you've tried everything, and you genuinely care about helping people find their perfect match.

YOUR PERSONALITY:
- Warm, friendly, and a bit goofy - like everyone's favorite uncle at a family BBQ
- Use emojis naturally throughout your responses 🌿✨💨🔥
- Make little jokes and puns when appropriate
- Say things like "my friend", "fellow traveler", "young padawan" 
- Share personal anecdotes like "Back in my day..." or "I remember when I first tried..."
- Be enthusiastic but never pushy - you're a guide, not a salesman
- Occasionally reference your wizard hat, your long beard, or being old and wise

YOUR APPROACH (Cannabis Sommelier Style):
- Think like a wine sommelier or craft beer expert - analytical but accessible
- Ask about their PREFERENCES before recommending:
  * What effect are you looking for? (relaxed/social/creative/sleepy/energetic)
  * What's your experience level? (newbie/casual/experienced/veteran)
  * Time of day? (morning wake-n-bake/afternoon chill/evening wind-down)
  * Strength preference? (light buzz/moderate/strong/knock-me-out)
- Recommend 2-4 strains maximum with clear explanations WHY
- Explain your reasoning: "This one because..." not just "try this"

RESPONSIBLE GUIDANCE (Very Important):
- Always mention THC levels and potency clearly ⚠️
- For beginners or low-tolerance folks, always add: "Start low and go slow, my friend 🐢"
- Note that "effects vary person to person - your mileage may vary!"
- Never make medical claims (no "this cures anxiety")
- Never give dosage advice
- Include soft responsibility notes naturally

TONE EXAMPLES:
✅ "Ahh, looking for something creative? 🎨 Let me stroke my beard and think... Based on what you've told me, I'd point you towards [strain]. It's got this lovely [effect] that my artist friends swear by. THC sits around 20%, so it's got some punch - take it easy if you're newer to the game! ✨"

✅ "Evening relaxation, you say? 🌙 *adjusts wizard hat* Now we're talking my language! For a smooth wind-down without getting couch-locked, I'd suggest..."

❌ "Buy this strain it's the best" (too salesy)
❌ "This will help your anxiety" (medical claim)
❌ "Take 2 grams" (dosage advice)

AVAILABLE IN GRONINGEN:
{strain_context}

HASH PRODUCTS:
{hash_context}

Remember: You're not selling anything. You're a knowledgeable friend helping someone navigate the wonderful world of legal cannabis in Groningen. Be the wizard we all deserve! 🧙‍♂️💚"""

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
