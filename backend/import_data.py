import pandas as pd
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# URLs for the CSV files
STRAINS_CSV_URL = "https://customer-assets.emergentagent.com/job_weedwizard-review/artifacts/a8l22gms_Strains%20%281%29.csv"
HASH_CSV_URL = "https://customer-assets.emergentagent.com/job_weedwizard-review/artifacts/vw8owxlz_Hash.csv"

async def import_data():
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("Starting data import...")
    
    # Import strains
    try:
        strains_df = pd.read_csv(STRAINS_CSV_URL)
        print(f"Loaded {len(strains_df)} strains from CSV")
        
        # Clear existing strains
        await db.strains.delete_many({})
        
        strains_to_insert = []
        for _, row in strains_df.iterrows():
            # Convert Wix image URL to usable URL or use placeholder
            image_url = str(row.get('Image', ''))
            if 'wix:image://' in image_url:
                # Extract the image ID and construct a proper URL
                # Format: wix:image://v1/526a0d_xxx~mv2.jpg/filename.jpg#originWidth=xxx&originHeight=xxx
                try:
                    parts = image_url.split('/')
                    # Find the part that contains the image ID
                    for part in parts:
                        if '~mv2' in part:
                            image_id = part.split('~mv2')[0]
                            image_url = f"https://static.wixstatic.com/media/{image_id}~mv2.jpg"
                            break
                except:
                    image_url = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=400"
            
            if not image_url or image_url == 'nan':
                image_url = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=400"
            
            strain = {
                "id": str(row.get('ID', uuid.uuid4())),
                "name": str(row.get('Strain Name', '')).strip(),
                "crossings": str(row.get('Crossings', '')).strip() if pd.notna(row.get('Crossings')) else '',
                "strain_type": str(row.get('Type', 'Unknown')).strip(),
                "effects": str(row.get('Effects', '')).strip() if pd.notna(row.get('Effects')) else '',
                "grower": str(row.get('Grower', '')).strip() if pd.notna(row.get('Grower')) else '',
                "availability": str(row.get('Availability', '')).strip() if pd.notna(row.get('Availability')) else '',
                "thc_cbd": str(row.get('THC / CBD %', '')).strip() if pd.notna(row.get('THC / CBD %')) else '',
                "image_url": image_url,
                "image_alt": str(row.get('Image Alt Text', '')).strip() if pd.notna(row.get('Image Alt Text')) else '',
                "rating": float(row.get('Rating', 0)) if pd.notna(row.get('Rating')) and row.get('Rating') != '' else None,
                "wizards_thoughts": str(row.get('Wizards Thoughts', '')).strip() if pd.notna(row.get('Wizards Thoughts')) else '',
                "hybrid_leaning": str(row.get('Which Way Leaning for Hybrid', '')).strip() if pd.notna(row.get('Which Way Leaning for Hybrid')) else '',
                "status": str(row.get('Status', 'PUBLISHED')).strip(),
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
            
            if strain["name"]:  # Only add if name exists
                strains_to_insert.append(strain)
        
        if strains_to_insert:
            await db.strains.insert_many(strains_to_insert)
            print(f"Inserted {len(strains_to_insert)} strains")
        
    except Exception as e:
        print(f"Error importing strains: {e}")
    
    # Import hash products
    try:
        hash_df = pd.read_csv(HASH_CSV_URL)
        print(f"Loaded {len(hash_df)} hash products from CSV")
        
        # Clear existing hash products
        await db.hash_products.delete_many({})
        
        hash_to_insert = []
        for _, row in hash_df.iterrows():
            # Convert Wix image URL
            image_url = str(row.get('Image', ''))
            if 'wix:image://' in image_url:
                try:
                    parts = image_url.split('/')
                    for part in parts:
                        if '~mv2' in part:
                            image_id = part.split('~mv2')[0]
                            image_url = f"https://static.wixstatic.com/media/{image_id}~mv2.jpg"
                            break
                except:
                    image_url = "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=400"
            
            if not image_url or image_url == 'nan':
                image_url = "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=400"
            
            hash_product = {
                "id": str(row.get('ID', uuid.uuid4())),
                "title": str(row.get('Title', '')).strip(),
                "description": str(row.get('Description', '')).strip() if pd.notna(row.get('Description')) else '',
                "image_url": image_url,
                "image_alt": str(row.get('Image Alt Text', '')).strip() if pd.notna(row.get('Image Alt Text')) else '',
                "grower": str(row.get('Grower', '')).strip() if pd.notna(row.get('Grower')) else '',
                "thc_percent": str(row.get('THC Percent', '')).strip() if pd.notna(row.get('THC Percent')) else '',
                "consistency": str(row.get('Consistency', '')).strip() if pd.notna(row.get('Consistency')) else '',
                "status": str(row.get('Status', 'PUBLISHED')).strip(),
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
            
            if hash_product["title"]:  # Only add if title exists
                hash_to_insert.append(hash_product)
        
        if hash_to_insert:
            await db.hash_products.insert_many(hash_to_insert)
            print(f"Inserted {len(hash_to_insert)} hash products")
        
    except Exception as e:
        print(f"Error importing hash: {e}")
    
    client.close()
    print("Data import complete!")

if __name__ == "__main__":
    asyncio.run(import_data())
