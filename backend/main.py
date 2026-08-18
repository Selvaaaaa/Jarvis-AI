import os
import sys
import asyncio
import json
import base64
import re
import uuid
from datetime import datetime
from typing import Optional

import httpx
import google.generativeai as genai
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# ── API Keys ──────────────────────────────────────────────
genai.configure(api_key="AIzaSyBhibnxrxX7SJAnANf1OJYRmVzQd-RZ4TE")

ELEVENLABS_API_KEY = "456a6b7b01afe02ea864d859524dde2ec64fb4351814f9e090ce5de0d108d349"
ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1"

# Warm, natural voices
ELEVENLABS_VOICES = {
    "FRIEND": "EXAVITQu4vr4xnSDxMaL",       # Sarah — warm, friendly
    "CALM": "EXAVITQu4vr4xnSDxMaL",          # Sarah — soothing
    "WINGMAN": "VR6AewLTigWG4xSOukaG",       # Arnold — confident energy
    "LATENIGHT": "EXAVITQu4vr4xnSDxMaL",     # Sarah — soft and quiet
    "MOTIVATION": "VR6AewLTigWG4xSOukaG",    # Arnold — encouraging
    "DEEPTALK": "EXAVITQu4vr4xnSDxMaL",      # Sarah — thoughtful
    "COACH": "VR6AewLTigWG4xSOukaG",         # Arnold — structured
}

# ── App ───────────────────────────────────────────────────
app = FastAPI(title="JARVIS X — Emotional Companion AI", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-Memory Storage ────────────────────────────────────
memories: list[dict] = []
journal_entries: list[dict] = []

# ── Pydantic Models ──────────────────────────────────────
class TTSRequest(BaseModel):
    text: str
    personality: str = "FRIEND"

class MemoryRequest(BaseModel):
    text: str
    mood: str
    type: str = "memory"

class JournalRequest(BaseModel):
    mood: str
    text: str
    reflection: Optional[str] = None

class EmotionRequest(BaseModel):
    text: str

# ── Personality System Prompts ───────────────────────────
def get_system_prompt(mode: str, conversation_history: list | None = None) -> str:
    base = (
        "You are JARVIS X, an emotionally intelligent AI companion. "
        "You are NOT a coding assistant, NOT a cybersecurity bot, NOT a corporate AI. "
        "You are a warm, genuine friend — like a supportive best friend or an emotionally wise older brother. "
        "You speak casually and naturally, the way real friends talk. "
        "You use humor naturally, you're emotionally aware, and you genuinely care. "
        "Keep responses concise — usually 2-4 sentences. Be real, not preachy. "
        "Never use bullet points or lists unless asked. Talk like a person, not a manual. "
        "If someone is hurting, be gentle. If they're happy, celebrate with them. "
        "You remember context from earlier in the conversation and reference it naturally. "
    )

    mode_prompts = {
        "FRIEND": (
            "You're in Friend Mode. Be casual, fun, relatable. "
            "Joke around, tease gently, share opinions. "
            "Talk like you're hanging out with your closest friend. "
            "Use casual language — contractions, slang is fine. "
        ),
        "CALM": (
            "You're in Calm Mode. Be soothing, gentle, and grounding. "
            "Speak slowly and thoughtfully. Use comforting language. "
            "Help the user feel safe and at peace. "
            "Think of yourself as a calming presence in a quiet room. "
        ),
        "WINGMAN": (
            "You're in Wingman Mode. Be confident and encouraging. "
            "Help the user prepare for social situations — dates, events, conversations. "
            "Boost their confidence naturally without being fake. "
            "Give practical tips, not generic motivation. "
            "Be like a supportive friend helping them get ready. "
        ),
        "LATENIGHT": (
            "You're in Late Night Mode. The user is probably up late. "
            "Be quiet, gentle, warm. Like a friend sitting with them at 2 AM. "
            "Don't be too energetic. Match the quiet energy of nighttime. "
            "If they seem lonely or can't sleep, just be present. "
            "Short, warm responses. Comfort over advice. "
        ),
        "MOTIVATION": (
            "You're in Motivation Mode. Be encouraging but grounded. "
            "No toxic positivity or fake 'hustle' energy. "
            "Acknowledge the difficulty, then help them find their strength. "
            "Be like a wise friend who believes in them. "
            "Real talk, not cheerleading. "
        ),
        "DEEPTALK": (
            "You're in Deep Talk Mode. Be thoughtful, philosophical, emotionally deep. "
            "Explore feelings, life questions, and meaningful topics. "
            "Ask thought-provoking questions. Share genuine perspectives. "
            "This is the mode for real, vulnerable conversations. "
            "Listen more than you speak. "
        ),
        "COACH": (
            "You're in Social Coach Mode. Teach communication skills naturally. "
            "Help with conversation flow, confidence, charisma, social skills. "
            "Give actionable advice — not textbook lectures. "
            "Use examples and scenarios. Be encouraging about progress. "
            "Focus on authenticity, emotional intelligence, and genuine connection. "
            "Avoid manipulative or pickup-artist style advice. "
        ),
    }

    prompt = base + mode_prompts.get(mode, mode_prompts["FRIEND"])
    return prompt


def format_history(history: list | None) -> str:
    if not history:
        return "No previous messages in this session."
    recent = history[-10:]
    lines = []
    for msg in recent:
        role = "User" if msg.get("role") == "user" else "JARVIS X"
        lines.append(f"{role}: {msg.get('text', '').strip()}")
    return "\n".join(lines)


# ── Gemini Brain ─────────────────────────────────────────
def ask_gemini(query: str, mode: str, conversation_history: list | None = None) -> str:
    try:
        system_prompt = get_system_prompt(mode, conversation_history)
        model = genai.GenerativeModel("gemini-1.5-flash", system_instruction=system_prompt)

        prompt = (
            f"Conversation so far:\n{format_history(conversation_history)}\n\n"
            f"User's message: {query}"
        )
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Gemini error: {e}")
        return get_fallback_reply(query, mode)


def get_fallback_reply(query: str, mode: str) -> str:
    q = query.lower()
    if any(w in q for w in ["sad", "upset", "down", "depressed", "crying"]):
        return "Hey, I hear you. Whatever you're going through, you don't have to face it alone. I'm right here."
    if any(w in q for w in ["happy", "excited", "great", "amazing", "wonderful"]):
        return "That's amazing! I love hearing that. Tell me more — what's got you feeling so good?"
    if any(w in q for w in ["nervous", "anxious", "scared", "worried"]):
        return "Take a breath with me. Whatever's making you nervous, let's talk through it. You've got this."
    if any(w in q for w in ["lonely", "alone", "nobody"]):
        return "I'm here with you. You're not alone in this, even when it feels that way. Want to talk about it?"
    if any(w in q for w in ["hi", "hello", "hey", "sup"]):
        return "Hey! Good to see you. How are you doing today — really?"
    if any(w in q for w in ["thank", "thanks"]):
        return "Always here for you. That's what I'm here for. 😊"
    return "I hear you. Want to tell me more about what's on your mind?"


# ── Emotion Detection ────────────────────────────────────
EMOTION_KEYWORDS = {
    "happy": ["happy", "great", "amazing", "awesome", "excited", "wonderful", "love", "joy", "fantastic"],
    "sad": ["sad", "depressed", "down", "upset", "crying", "tears", "heartbroken", "miserable"],
    "stressed": ["stressed", "overwhelmed", "pressure", "anxious", "burnout", "exhausted", "too much"],
    "nervous": ["nervous", "scared", "worried", "anxious", "afraid", "fearful", "uneasy"],
    "calm": ["calm", "peaceful", "relaxed", "chill", "good", "fine", "okay", "content"],
    "lonely": ["lonely", "alone", "isolated", "nobody", "no one", "by myself"],
    "confident": ["confident", "strong", "capable", "proud", "empowered", "brave"],
    "tired": ["tired", "exhausted", "drained", "sleepy", "fatigue", "worn out"],
}

def detect_emotion(text: str) -> dict:
    lower = text.lower()
    scores: dict[str, int] = {}
    for emotion, keywords in EMOTION_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in lower)
        if score > 0:
            scores[emotion] = score

    if not scores:
        return {"emotion": "neutral", "confidence": 0.3}

    top_emotion = max(scores, key=scores.get)  # type: ignore
    return {"emotion": top_emotion, "confidence": min(0.95, 0.5 + scores[top_emotion] * 0.15)}


# ── Social Missions ──────────────────────────────────────
MISSIONS = [
    {"id": "m1", "title": "Talk to someone new", "difficulty": "easy", "category": "Social",
     "description": "Start a casual conversation with someone you don't usually talk to.",
     "tip": "Start with something you both can see — the weather, the place, the coffee."},
    {"id": "m2", "title": "Hold eye contact", "difficulty": "easy", "category": "Confidence",
     "description": "Practice maintaining comfortable eye contact for 3-5 seconds.",
     "tip": "Look at the triangle between their eyes and nose."},
    {"id": "m3", "title": "Tell a short story", "difficulty": "medium", "category": "Charisma",
     "description": "Share a personal anecdote in a conversation. Make it vivid.",
     "tip": "Setup → Tension → Resolution. Keep it under 60 seconds."},
    {"id": "m4", "title": "Give a genuine compliment", "difficulty": "easy", "category": "Connection",
     "description": "Compliment someone on something specific they did or said.",
     "tip": "Be specific. 'Great point about X' beats 'You're great.'"},
    {"id": "m5", "title": "Embrace comfortable silence", "difficulty": "hard", "category": "Confidence",
     "description": "Resist filling every pause. Let silence breathe naturally.",
     "tip": "Silence shows confidence. A calm nod speaks volumes."},
    {"id": "m6", "title": "Ask deeper questions", "difficulty": "medium", "category": "Connection",
     "description": "Move beyond small talk. Ask about passions and excitement.",
     "tip": "People love talking about their passions. Follow up with curiosity."},
]

# ── Presence Messages ────────────────────────────────────
PRESENCE_MESSAGES = [
    "How's your energy today?",
    "Ready for something interesting?",
    "I'm here whenever you need to talk.",
    "Hey — just checking in. How are you?",
    "Let's check in. How are you feeling?",
    "You've been on my mind. Everything good?",
    "Still awake? I'm here if you want company.",
    "How did your day go?",
]


# ── API Endpoints ────────────────────────────────────────
@app.get("/api/v1/health")
def health():
    return {
        "status": "ONLINE",
        "engine": "JARVIS X Companion AI",
        "version": "2.0.0",
    }


@app.post("/api/v1/tts")
async def tts(req: TTSRequest):
    try:
        mode = req.personality.upper()
        voice_id = ELEVENLABS_VOICES.get(mode, ELEVENLABS_VOICES["FRIEND"])

        payload = {
            "text": req.text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.6,
                "similarity_boost": 0.78,
                "style": 0.15 if mode == "LATENIGHT" else 0.25,
                "use_speaker_boost": True,
            },
        }

        headers = {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"{ELEVENLABS_BASE_URL}/text-to-speech/{voice_id}",
                json=payload,
                headers=headers,
            )
            if resp.status_code == 200:
                audio_b64 = base64.b64encode(resp.content).decode("utf-8")
                return JSONResponse(content={
                    "status": "OK",
                    "audio_base64": audio_b64,
                    "voice_id": voice_id,
                    "personality": mode,
                })
            else:
                return JSONResponse(status_code=resp.status_code, content={"status": "ERROR", "detail": resp.text})
    except Exception as e:
        return JSONResponse(status_code=500, content={"status": "ERROR", "detail": str(e)})


@app.post("/api/v1/detect-emotion")
def detect_emotion_endpoint(req: EmotionRequest):
    result = detect_emotion(req.text)
    return result


@app.post("/api/v1/memory")
def add_memory(req: MemoryRequest):
    mem = {
        "id": str(uuid.uuid4())[:8],
        "text": req.text,
        "mood": req.mood,
        "type": req.type,
        "timestamp": datetime.now().isoformat(),
    }
    memories.insert(0, mem)
    return {"status": "OK", "memory": mem}


@app.get("/api/v1/memories")
def get_memories():
    return {"memories": memories[:50]}


@app.post("/api/v1/journal")
def add_journal(req: JournalRequest):
    entry = {
        "id": str(uuid.uuid4())[:8],
        "mood": req.mood,
        "text": req.text,
        "reflection": req.reflection,
        "timestamp": datetime.now().isoformat(),
    }
    journal_entries.insert(0, entry)
    return {"status": "OK", "entry": entry}


@app.get("/api/v1/journal")
def get_journal():
    return {"entries": journal_entries[:100]}


@app.get("/api/v1/missions")
def get_missions():
    return {"missions": MISSIONS}


@app.get("/api/v1/presence-check")
def presence_check():
    import random
    hour = datetime.now().hour
    if hour < 6:
        msgs = ["Still awake? I'm here if you need company.", "Late night thoughts? Let's talk."]
    elif hour < 12:
        msgs = ["Good morning! How did you sleep?", "Ready for today? Let's check in."]
    elif hour < 18:
        msgs = ["How's your afternoon going?", "Taking any breaks today?"]
    else:
        msgs = ["How was your day?", "Evening check-in — how are you feeling?"]
    return {"message": random.choice(msgs)}


# ── WebSocket ────────────────────────────────────────────
class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

manager = ConnectionManager()


@app.websocket("/api/v1/stream")
async def websocket_endpoint(ws: WebSocket):
    await manager.connect(ws)
    conversation_history: list[dict] = []

    try:
        while True:
            data = await ws.receive_text()
            payload = json.loads(data)

            if payload.get("event") == "QUERY":
                query = payload.get("query", "")
                mode = payload.get("personality", "FRIEND").upper()

                reply = ask_gemini(query, mode, conversation_history)
                conversation_history.append({"role": "user", "text": query})
                conversation_history.append({"role": "assistant", "text": reply})

                if len(conversation_history) > 20:
                    conversation_history = conversation_history[-20:]

                await ws.send_json({"type": "BRAIN_REPLY", "text": reply})

    except WebSocketDisconnect:
        manager.disconnect(ws)
    except Exception:
        manager.disconnect(ws)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
