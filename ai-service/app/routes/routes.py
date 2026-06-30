import json
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Any
from app.config import settings
from app.prompts.prompts import (
    ITINERARY_SYSTEM_PROMPT,
    CHAT_SYSTEM_PROMPT
)

router = APIRouter()

# Initialize Groq client
groq_client = None
if settings.has_groq_credentials:
    try:
        from groq import Groq
        groq_client = Groq(api_key=settings.GROQ_API_KEY)
        print(">>> Groq API Client initialized successfully.")
    except Exception as e:
        print(f"Failed to initialize Groq Client: {e}")

# Initialize OpenAI Client if credentials are provided
openai_client = None
if settings.has_openai_credentials:
    try:
        from openai import OpenAI
        openai_client = OpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=settings.OPENAI_BASE_URL
        )
        print(">>> OpenAI Client initialized successfully.")
    except Exception as e:
        print(f"Failed to initialize OpenAI Client: {e}")

class ItineraryRequest(BaseModel):
    sourceCity: str
    destination: str
    startDate: str
    endDate: str
    travelers: int
    budget: float
    travelStyle: str
    interests: List[str]
    foodPreference: str
    pace: str

class ChatRequest(BaseModel):
    message: str
    itinerary: Any
    history: List[dict]

def generate_mock_itinerary(prompt_input):
    dest = prompt_input.get("destination", "Pondicherry")
    source = prompt_input.get("sourceCity", "Chennai")
    try:
        duration = int(prompt_input.get("duration", 3))
    except Exception:
        duration = 3
    
    # Packing checklist
    packing = ["Sunscreen", "Comfortable walking shoes", "Travel documents", "Camera", "Chargers"]
    if any(k in dest.lower() for k in ["ooty", "kodai", "shimla", "manali"]):
        packing.extend(["Warm jacket", "Thermals", "Umbrella"])
        
    days = []
    est_total_cost = 0
    
    # Handle multi-city stops logic if destination has commas
    cities = [c.strip() for c in dest.split(",") if c.strip()]
    if not cities:
        cities = [dest]
        
    previous_city = None
    for i in range(1, duration + 1):
        # Rotate cities sequentially for multi-city routing fallback
        current_city = cities[(i - 1) % len(cities)]
        day_cost = 1500
        est_total_cost += day_cost
        
        day_activities = []
        if i == 1:
            # First activity is transit on Day 1
            day_activities.append({
                "timeBlock": "06:00 AM - 10:00 AM",
                "title": f"Transit from {source} to {current_city}",
                "description": f"Depart from {source} and travel to {current_city}. Check-in and boarding details included.",
                "cost": 1500,
                "category": "transit",
                "locationName": f"{source} Station / Airport"
            })
            # Second activity is lodging check-in
            day_activities.append({
                "timeBlock": "11:00 AM - 12:30 PM",
                "title": f"Check-in to Hotel in {current_city}",
                "description": f"Check-in at a highly recommended local hotel/resort in {current_city}.",
                "cost": 0,
                "category": "lodging",
                "locationName": f"{current_city} Hotel"
            })
        elif previous_city and current_city != previous_city:
            # Transit between cities
            day_activities.append({
                "timeBlock": "08:00 AM - 11:00 AM",
                "title": f"Transit from {previous_city} to {current_city}",
                "description": f"Check-out from hotel and travel from {previous_city} to {current_city}.",
                "cost": 500,
                "category": "transit",
                "locationName": f"{previous_city} to {current_city} Route"
            })
            day_activities.append({
                "timeBlock": "11:30 AM - 01:00 PM",
                "title": f"Check-in to Hotel in {current_city}",
                "description": f"Check-in at a beautiful resort in {current_city}.",
                "cost": 0,
                "category": "lodging",
                "locationName": f"{current_city} Hotel"
            })
        else:
            # Normal day top sightseeing
            day_activities.append({
                "timeBlock": "09:00 AM - 12:00 PM",
                "title": f"Visit {current_city} Top Sightseeing Spot",
                "description": f"Enjoy the morning breeze exploring popular tourist destinations in {current_city}.",
                "cost": 250,
                "category": "sightseeing",
                "locationName": f"{current_city} Center"
            })

        # Add lunch/food and evening walk
        day_activities.extend([
            {
                "timeBlock": "01:00 PM - 03:00 PM",
                "title": f"Authentic Lunch in {current_city}",
                "description": f"Savor authentic regional recipes at a highly recommended local restaurant in {current_city}.",
                "cost": 450,
                "category": "food",
                "locationName": f"{current_city} Town"
            },
            {
                "timeBlock": "04:00 PM - 07:00 PM",
                "title": f"Evening Leisure Walk & Local Markets in {current_city}",
                "description": f"Walk through local handicraft markets in {current_city} and enjoy street shopping.",
                "cost": 0,
                "category": "leisure",
                "locationName": f"{current_city} Main Bazaar"
            }
        ])
        
        days.append({
            "dayNumber": i,
            "theme": f"Exploring {current_city}",
            "activities": day_activities
        })
        previous_city = current_city
        
    transportation = [
        {
            "type": "cab",
            "provider": "Uber Outstation / Local Cab Services",
            "details": f"Direct cab from {source} to {dest} with comfortable private ride.",
            "cost": 4500,
            "duration": "Approx 4-5 hours"
        },
        {
            "type": "bus",
            "provider": "KSRTC / Private Sleeper Bus",
            "details": f"AC Sleeper bus departing from {source} Central to {dest}.",
            "cost": 1200,
            "duration": "Approx 5-6 hours"
        }
    ]
    
    return {
        "destination": dest,
        "duration": duration,
        "estimatedTotalCost": est_total_cost + 4500,
        "packingList": packing,
        "transportationOptions": transportation,
        "days": days
    }

@router.post("/generate")
async def generate_itinerary(req: ItineraryRequest):
    # Calculate duration
    try:
        start_dt = datetime.strptime(req.startDate.split("T")[0], "%Y-%m-%d")
        end_dt = datetime.strptime(req.endDate.split("T")[0], "%Y-%m-%d")
        duration_days = (end_dt - start_dt).days + 1
        if duration_days <= 0:
            duration_days = 1
    except Exception:
        duration_days = 3 # fallback
        
    prompt_input = {
        "sourceCity": req.sourceCity,
        "destination": req.destination,
        "duration": duration_days,
        "travelers": req.travelers,
        "budget": req.budget,
        "travelStyle": req.travelStyle,
        "interests": req.interests,
        "foodPreference": req.foodPreference,
        "pace": req.pace
    }

    # Choice 1: Use Groq API
    if settings.has_groq_credentials and groq_client is not None:
        try:
            print(f"Calling Groq ({settings.GROQ_MODEL}) API for itinerary...")
            response = groq_client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=[
                    {"role": "system", "content": ITINERARY_SYSTEM_PROMPT},
                    {"role": "user", "content": f"Generate a trip itinerary based on this request details:\n{json.dumps(prompt_input)}"}
                ],
                response_format={"type": "json_object"}
            )
            raw_content = response.choices[0].message.content
            itinerary_data = json.loads(raw_content)
            return itinerary_data
        except Exception as e:
            print(f"Error calling Groq API: {e}. Trying fallbacks...")

    # Choice 2: Use OpenAI API
    if settings.has_openai_credentials and openai_client is not None:
        try:
            print(f"Calling OpenAI ({settings.OPENAI_MODEL}) API for itinerary...")
            response = openai_client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": ITINERARY_SYSTEM_PROMPT},
                    {"role": "user", "content": f"Generate a trip itinerary based on this request details:\n{json.dumps(prompt_input)}"}
                ],
                response_format={"type": "json_object"}
            )
            raw_content = response.choices[0].message.content
            itinerary_data = json.loads(raw_content)
            return itinerary_data
        except Exception as e:
            print(f"Error calling OpenAI API: {e}. Trying fallbacks...")

    print("Warning: All AI services failed or are not configured. Falling back to dynamic mock itinerary generation.")
    return generate_mock_itinerary(prompt_input)

@router.post("/chat")
async def ai_chat(req: ChatRequest):
    # Choice 1: Groq API Chat
    if settings.has_groq_credentials and groq_client is not None:
        try:
            print(f"Calling Groq ({settings.GROQ_MODEL}) API for chat...")
            messages = [
                {"role": "system", "content": CHAT_SYSTEM_PROMPT}
            ]
            for item in req.history:
                messages.append({"role": item.get("role", "user"), "content": item.get("content", "")})
                
            messages.append({
                "role": "user",
                "content": f"Current Itinerary:\n{json.dumps(req.itinerary)}\n\nUser request: {req.message}"
            })
            
            response = groq_client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=messages
            )
            
            reply = response.choices[0].message.content
            
            # Extract action block if exists
            action_data = None
            if "```json" in reply:
                try:
                    parts = reply.split("```json")
                    json_part = parts[1].split("```")[0].strip()
                    action_data = json.loads(json_part)
                    reply = parts[0].strip() + "\n" + (parts[1].split("```")[1].strip() if len(parts[1].split("```")) > 1 else "")
                except Exception:
                    pass
            else:
                brace_indices = [i for i, char in enumerate(reply) if char == "{"]
                for idx in reversed(brace_indices):
                    json_candidate = reply[idx:].strip()
                    try:
                        data = json.loads(json_candidate)
                        if isinstance(data, dict) and "action" in data:
                            action_data = data
                            reply = reply[:idx].strip()
                            break
                    except Exception:
                        continue
                    
            return {
                "reply": reply,
                "action": action_data
            }
        except Exception as e:
            print(f"Error in Groq chat: {e}. Trying fallback...")

    # Choice 2: OpenAI API Chat
    if settings.has_openai_credentials and openai_client is not None:
        try:
            print(f"Calling OpenAI ({settings.OPENAI_MODEL}) API for chat...")
            messages = [
                {"role": "system", "content": CHAT_SYSTEM_PROMPT}
            ]
            for item in req.history:
                messages.append({"role": item.get("role", "user"), "content": item.get("content", "")})
                
            messages.append({
                "role": "user",
                "content": f"Current Itinerary:\n{json.dumps(req.itinerary)}\n\nUser request: {req.message}"
            })
            
            response = openai_client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=messages
            )
            
            reply = response.choices[0].message.content
            
            action_data = None
            if "```json" in reply:
                try:
                    parts = reply.split("```json")
                    json_part = parts[1].split("```")[0].strip()
                    action_data = json.loads(json_part)
                    reply = parts[0].strip() + "\n" + (parts[1].split("```")[1].strip() if len(parts[1].split("```")) > 1 else "")
                except Exception:
                    pass
            else:
                brace_indices = [i for i, char in enumerate(reply) if char == "{"]
                for idx in reversed(brace_indices):
                    json_candidate = reply[idx:].strip()
                    try:
                        data = json.loads(json_candidate)
                        if isinstance(data, dict) and "action" in data:
                            action_data = data
                            reply = reply[:idx].strip()
                            break
                    except Exception:
                        continue
                    
            return {
                "reply": reply,
                "action": action_data
            }
        except Exception as e:
            print(f"Error in OpenAI chat: {e}. Trying fallback...")

    print("Warning: All chat AI services failed or are not configured. Returning offline mock reply.")
    return {
        "reply": f"In offline mode (Groq API error), I've received your request: '{req.message}'. Please check the recommendation side tabs to manually search and pin activities/hotels to Day {req.itinerary.get('days', [{}])[0].get('dayNumber', 1)}.",
        "action": None
    }
