from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import warnings
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import resend
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2.credentials import Credentials

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Resend API setup
resend.api_key = os.getenv('RESEND_API_KEY', '')
SENDER_EMAIL = os.getenv('SENDER_EMAIL', 'onboarding@resend.dev')
ADMIN_EMAIL = os.getenv('ADMIN_EMAIL', 'admin@restaurant.com')

# Google Sheets OAuth
GOOGLE_CLIENT_ID = os.getenv('GOOGLE_CLIENT_ID', '')
GOOGLE_CLIENT_SECRET = os.getenv('GOOGLE_CLIENT_SECRET', '')
REDIRECT_URI = os.getenv('REDIRECT_URI', '')
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "openid",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile"
]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Models
class ContactForm(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    message: str
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactFormCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    message: str

class Reservation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    date: str
    time: str
    guests: int
    special_requests: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReservationCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    date: str
    time: str
    guests: int
    special_requests: Optional[str] = None

class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    quantity: int
    price: float

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    email: EmailStr
    phone: str
    delivery_address: str
    items: List[OrderItem]
    total_amount: float
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customer_name: str
    email: EmailStr
    phone: str
    delivery_address: str
    items: List[OrderItem]
    total_amount: float

class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    image_url: Optional[str] = None
    is_featured: bool = False

class MenuItemCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image_url: Optional[str] = None
    is_featured: bool = False

class Newsletter(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    subscribed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NewsletterCreate(BaseModel):
    email: EmailStr

# Helper functions
async def send_email_async(recipient: str, subject: str, html_content: str):
    if not resend.api_key:
        logger.warning("Resend API key not configured")
        return None
    
    params = {
        "from": SENDER_EMAIL,
        "to": [recipient],
        "subject": subject,
        "html": html_content
    }
    
    try:
        email = await asyncio.to_thread(resend.Emails.send, params)
        return email
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return None

async def save_to_google_sheets(data: dict, user_id: str = "admin"):
    try:
        token_doc = await db.google_tokens.find_one({"user_id": user_id}, {"_id": 0})
        if not token_doc:
            logger.warning("Google Sheets not configured")
            return False
        
        creds = Credentials(
            token=token_doc["access_token"],
            refresh_token=token_doc.get("refresh_token"),
            token_uri=token_doc["token_uri"],
            client_id=token_doc["client_id"],
            client_secret=token_doc["client_secret"]
        )
        
        expires = token_doc["expires_at"]
        if isinstance(expires, str):
            expires = datetime.fromisoformat(expires)
        if expires.tzinfo is None:
            expires = expires.replace(tzinfo=timezone.utc)
        
        if datetime.now(timezone.utc) >= expires:
            creds.refresh(GoogleRequest())
            await db.google_tokens.update_one(
                {"user_id": user_id},
                {"$set": {"access_token": creds.token, "expires_at": datetime.now(timezone.utc).isoformat()}}
            )
        
        spreadsheet_id = token_doc.get("spreadsheet_id")
        if not spreadsheet_id:
            return False
        
        service = build('sheets', 'v4', credentials=creds)
        values = [[data.get(k, '') for k in data.keys()]]
        body = {"values": values}
        
        await asyncio.to_thread(
            service.spreadsheets().values().append(
                spreadsheetId=spreadsheet_id,
                range="Sheet1!A:Z",
                valueInputOption="RAW",
                body=body
            ).execute
        )
        return True
    except Exception as e:
        logger.error(f"Failed to save to Google Sheets: {str(e)}")
        return False

# Routes
@api_router.get("/")
async def root():
    return {"message": "Restaurant API"}

@api_router.post("/contact", response_model=ContactForm)
async def submit_contact(input: ContactFormCreate):
    contact_dict = input.model_dump()
    contact_obj = ContactForm(**contact_dict)
    
    doc = contact_obj.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    
    await db.contacts.insert_one(doc)
    
    # Send to Google Sheets
    sheets_data = {
        "Name": contact_obj.name,
        "Email": contact_obj.email,
        "Phone": contact_obj.phone,
        "Message": contact_obj.message,
        "Submitted At": contact_obj.submitted_at.isoformat()
    }
    await save_to_google_sheets(sheets_data)
    
    # Send email to admin
    admin_html = f"""
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> {contact_obj.name}</p>
    <p><strong>Email:</strong> {contact_obj.email}</p>
    <p><strong>Phone:</strong> {contact_obj.phone}</p>
    <p><strong>Message:</strong> {contact_obj.message}</p>
    """
    await send_email_async(ADMIN_EMAIL, "New Contact Form Submission", admin_html)
    
    # Send confirmation email to user
    user_html = f"""
    <h2>Thank you for contacting us!</h2>
    <p>Hi {contact_obj.name},</p>
    <p>We have received your message and will get back to you soon.</p>
    <p><strong>Your message:</strong> {contact_obj.message}</p>
    """
    await send_email_async(contact_obj.email, "Thank you for contacting us", user_html)
    
    return contact_obj

@api_router.post("/reservations", response_model=Reservation)
async def create_reservation(input: ReservationCreate):
    reservation_dict = input.model_dump()
    reservation_obj = Reservation(**reservation_dict)
    
    doc = reservation_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.reservations.insert_one(doc)
    
    # Send confirmation email
    html = f"""
    <h2>Reservation Confirmed</h2>
    <p>Hi {reservation_obj.name},</p>
    <p>Your table reservation has been confirmed!</p>
    <p><strong>Date:</strong> {reservation_obj.date}</p>
    <p><strong>Time:</strong> {reservation_obj.time}</p>
    <p><strong>Guests:</strong> {reservation_obj.guests}</p>
    <p>We look forward to serving you!</p>
    """
    await send_email_async(reservation_obj.email, "Reservation Confirmed", html)
    
    return reservation_obj

@api_router.get("/reservations", response_model=List[Reservation])
async def get_reservations():
    reservations = await db.reservations.find({}, {"_id": 0}).to_list(1000)
    for reservation in reservations:
        if isinstance(reservation['created_at'], str):
            reservation['created_at'] = datetime.fromisoformat(reservation['created_at'])
    return reservations

@api_router.post("/orders", response_model=Order)
async def create_order(input: OrderCreate):
    order_dict = input.model_dump()
    order_obj = Order(**order_dict)
    
    doc = order_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.orders.insert_one(doc)
    
    # Send confirmation email
    items_html = "".join([f"<li>{item['name']} x{item['quantity']} - ${item['price']}</li>" for item in order_obj.items])
    html = f"""
    <h2>Order Confirmed</h2>
    <p>Hi {order_obj.customer_name},</p>
    <p>Your order has been confirmed!</p>
    <p><strong>Order ID:</strong> {order_obj.id}</p>
    <p><strong>Items:</strong></p>
    <ul>{items_html}</ul>
    <p><strong>Total:</strong> ${order_obj.total_amount}</p>
    <p><strong>Delivery Address:</strong> {order_obj.delivery_address}</p>
    """
    await send_email_async(order_obj.email, "Order Confirmed", html)
    
    return order_obj

@api_router.get("/orders", response_model=List[Order])
async def get_orders():
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

@api_router.post("/menu", response_model=MenuItem)
async def create_menu_item(input: MenuItemCreate):
    menu_item_dict = input.model_dump()
    menu_item_obj = MenuItem(**menu_item_dict)
    
    doc = menu_item_obj.model_dump()
    await db.menu_items.insert_one(doc)
    
    return menu_item_obj

@api_router.get("/menu", response_model=List[MenuItem])
async def get_menu_items(category: Optional[str] = Query(None)):
    query = {"category": category} if category else {}
    menu_items = await db.menu_items.find(query, {"_id": 0}).to_list(1000)
    return menu_items

@api_router.get("/menu/featured", response_model=List[MenuItem])
async def get_featured_menu_items():
    menu_items = await db.menu_items.find({"is_featured": True}, {"_id": 0}).to_list(1000)
    return menu_items

@api_router.post("/newsletter", response_model=Newsletter)
async def subscribe_newsletter(input: NewsletterCreate):
    newsletter_dict = input.model_dump()
    newsletter_obj = Newsletter(**newsletter_dict)
    
    doc = newsletter_obj.model_dump()
    doc['subscribed_at'] = doc['subscribed_at'].isoformat()
    
    await db.newsletter.insert_one(doc)
    
    # Send welcome email
    html = """
    <h2>Welcome to Our Newsletter!</h2>
    <p>Thank you for subscribing to our newsletter.</p>
    <p>Stay tuned for exclusive offers and updates!</p>
    """
    await send_email_async(newsletter_obj.email, "Welcome to Our Newsletter", html)
    
    return newsletter_obj

# Google Sheets OAuth
@api_router.get("/oauth/sheets/login")
async def sheets_login(user_id: str = "admin"):
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise HTTPException(status_code=500, detail="Google OAuth not configured")
    
    flow = Flow.from_client_config({
        "web": {
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token"
        }
    }, scopes=SCOPES, redirect_uri=REDIRECT_URI)
    
    url, state = flow.authorization_url(
        access_type='offline',
        prompt='consent'
    )
    
    await db.oauth_states.insert_one({
        "state": state,
        "user_id": user_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    from fastapi.responses import RedirectResponse
    return RedirectResponse(url)

@api_router.get("/oauth/sheets/callback")
async def sheets_callback(code: str, state: str):
    state_doc = await db.oauth_states.find_one({"state": state}, {"_id": 0})
    if not state_doc:
        raise HTTPException(status_code=400, detail="Invalid state")
    
    user_id = state_doc["user_id"]
    
    flow = Flow.from_client_config({
        "web": {
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token"
        }
    }, scopes=SCOPES, redirect_uri=REDIRECT_URI)
    
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        flow.fetch_token(code=code)
    
    creds = flow.credentials
    
    required_scopes = {"https://www.googleapis.com/auth/spreadsheets"}
    granted_scopes = set(creds.scopes or [])
    if not required_scopes.issubset(granted_scopes):
        missing = required_scopes - granted_scopes
        logger.error(f"Missing required sheets scopes: {missing}")
        raise HTTPException(
            status_code=400,
            detail=f"Missing required sheets scopes: {', '.join(missing)}"
        )
    
    token_doc = {
        "user_id": user_id,
        "access_token": creds.token,
        "refresh_token": creds.refresh_token,
        "token_uri": creds.token_uri,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "expires_at": datetime.now(timezone.utc).isoformat(),
        "spreadsheet_id": ""
    }
    
    await db.google_tokens.update_one(
        {"user_id": user_id},
        {"$set": token_doc},
        upsert=True
    )
    
    await db.oauth_states.delete_one({"state": state})
    
    from fastapi.responses import RedirectResponse
    return RedirectResponse("/")

@api_router.post("/oauth/sheets/config")
async def configure_spreadsheet(spreadsheet_id: str, user_id: str = "admin"):
    result = await db.google_tokens.update_one(
        {"user_id": user_id},
        {"$set": {"spreadsheet_id": spreadsheet_id}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Google Sheets not connected")
    
    return {"message": "Spreadsheet configured successfully"}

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