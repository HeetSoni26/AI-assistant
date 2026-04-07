import os
import requests
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse, FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
import uvicorn
import io

from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI()

# Enable CORS for all origins during local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get API Keys
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")

# API Proxy: OpenAI / OpenRouter
@app.post("/api/chat")
async def chat_proxy(request: Request):
    if not OPENAI_API_KEY:
        print("ERROR: API Key missing from environment")
        raise HTTPException(status_code=500, detail="API key not configured in .env")
    
    body = await request.json()
    messages = body.get("messages", [])
    
    # OpenRouter Logic
    is_openrouter = OPENAI_API_KEY.startswith("sk-or")
    url = "https://openrouter.ai/api/v1/chat/completions" if is_openrouter else "https://api.openai.com/v1/chat/completions"
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {OPENAI_API_KEY}"
    }
    
    if is_openrouter:
        headers["HTTP-Referer"] = "http://localhost:3000"
        headers["X-Title"] = "JARVIS"

    # Optimization: Use cheaper model for OpenRouter to save credits
    model = "openai/gpt-4o-mini" if is_openrouter else "gpt-4o"
    
    try:
        print(f"DEBUG: Proxying request to {'OpenRouter' if is_openrouter else 'OpenAI'} (Model: {model})")
        response = requests.post(
            url,
            headers=headers,
            json={
                "model": model,
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": 500 # Limit tokens to protect user quota
            }
        )
        
        data = response.json()
        
        if response.status_code != 200:
            print(f"ERROR: Backend returned {response.status_code}: {data}")
            return data # Return the error JSON so the frontend can display it
            
        return data
    except Exception as e:
        print(f"EXCEPTION in chat_proxy: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# API Proxy: ElevenLabs
@app.post("/api/speak")
async def speak_proxy(request: Request):
    if not ELEVENLABS_API_KEY:
        raise HTTPException(status_code=500, detail="ElevenLabs API key not configured in .env")
    
    body = await request.json()
    text = body.get("text", "")
    voice_id = body.get("voiceId", "21m00Tcm4TlvDq8ikWAM")
    settings = body.get("settings", {})
    
    try:
        print(f"DEBUG: Proxying speech request to ElevenLabs (Voice: {voice_id})")
        response = requests.post(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
            headers={
                "Content-Type": "application/json",
                "xi-api-key": ELEVENLABS_API_KEY
            },
            json={
                "text": text,
                "model_id": "eleven_multilingual_v2",
                "voice_settings": settings
            },
            stream=True
        )
        
        if response.status_code != 200:
            data = response.json()
            print(f"ERROR: ElevenLabs returned {response.status_code}: {data}")
            return data # Now returns error directly for frontend to handle
            
        return StreamingResponse(io.BytesIO(response.content), media_type="audio/mpeg")
    except Exception as e:
        print(f"EXCEPTION in speak_proxy: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Serve static files
app.mount("/", StaticFiles(directory=".", html=True), name="static")

if __name__ == "__main__":
    print("""
JARVIS Neural Proxy Online
API Backend: http://localhost:8000/api
Frontend: http://localhost:8000
    """)
    uvicorn.run(app, host="0.0.0.0", port=8000)
