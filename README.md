# 🎙️ 100x Personal AI Voice Bot (Manoj Reddy)

An interactive, voice-first AI web application that represents **Manoj Reddy** for job interview assessments. Recruiters, hiring managers, and engineers can have natural spoken or written conversations to evaluate personality, technical mindset, and communication style.

---

## ✨ Features

- **🎙️ Real-time Voice Interaction:** Ask questions directly using your microphone with instant browser-native speech recognition (`Web Speech API`).
- **🗣️ Natural Voice Output:** Responses are spoken aloud dynamically using text-to-speech with replay controls and one-click muting.
- **🛡️ Authentic Profile Grounding:** AI speaks in the first-person as Manoj Reddy, referencing verified profile data without hallucinating unverified credentials or experiences.
- **🔒 Zero-Client Secrets:** API keys are kept strictly on the Python FastAPI backend. The frontend has zero exposed secrets and users are never prompted for keys.
- **💬 Spontaneous & Sample Questions:** Pre-configured with recruiter assessment questions and handles unexpected interview questions intelligently.
- **📱 Fully Responsive:** Clean, accessible dark-mode UI designed for desktop, tablet, and mobile screens.
- **⚡ Graceful Browser Fallbacks:** Detects unsupported browsers or denied microphone permissions and provides informative guidance with seamless text fallback.

---

## 🏛️ Architecture & System Design

```
+-------------------------------------------------------------+
|                      Client Browser                         |
|                                                             |
|  [ Microphone ] ---> [ SpeechRecognition ]                  |
|                             | (Question Text)               |
|                             v                               |
|                  React 18 + Vite UI                         |
|                             |                               |
+-----------------------------|-------------------------------+
                              | HTTP POST /api/chat
                              v
+-------------------------------------------------------------+
|                    FastAPI Backend                          |
|                                                             |
|  [ CORS & Validation ] ---> [ System Prompt & Profile ]     |
|                                     |                       |
|                                     v                       |
|                             [ OpenAI / Groq API ]           |
|                                     |                       |
+-------------------------------------|-----------------------+
                                      | (Answer Text)
+-------------------------------------v-----------------------+
|                      Client Browser                         |
|                                                             |
|  [ UI Render Answer ] ---> [ SpeechSynthesis (TTS) ] ---> 🔊|
+-------------------------------------------------------------+
```

---

## 🗂️ Project Structure

```
100x-personal-ai/
│
├── frontend/                     # React + Vite Client
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx        # Branding, connection badge, audio toggle
│   │   │   ├── VoiceButton.jsx   # Large microphone trigger with pulsing animations
│   │   │   ├── ChatWindow.jsx    # Scrollable stream & welcome hero banner
│   │   │   ├── ChatMessage.jsx   # Role messages, audio replay, copy buttons
│   │   │   ├── TextInput.jsx     # Fallback text input bar
│   │   │   ├── SampleQuestions.jsx # Recruiter prompt chips
│   │   │   └── InfoModal.jsx     # Assessment project details modal
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.js # STT hook with browser fallbacks
│   │   │   └── useSpeechSynthesis.js   # TTS hook with voice selection
│   │   ├── App.jsx               # Main state coordinator
│   │   ├── main.jsx              # React DOM entry
│   │   └── styles.css            # Responsive dark theme stylesheet
│   ├── index.html
│   ├── vite.config.js            # API proxy & dev server config
│   └── package.json
│
├── backend/                      # Python FastAPI Server
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py               # FastAPI routes (/api/health, /api/chat) & CORS
│   │   ├── ai.py                 # OpenAI / Groq SDK chat completion handler
│   │   ├── profile.py            # Structured candidate profile & system prompt
│   │   └── models.py             # Pydantic schemas (ChatRequest, ChatResponse)
│   ├── tests/
│   │   └── test_api.py           # Pytest test suite
│   └── requirements.txt
│
├── .env.example                  # Environment variable reference
├── .gitignore                    # Git ignore rule definitions
├── LICENSE                       # MIT License
└── README.md
```

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- **Node.js**: v18+ (tested on v22+)
- **Python**: 3.10+ (tested on 3.13+)

---

### 1. Backend Setup

```bash
cd backend

# 1. Create a virtual environment
python -m venv venv

# 2. Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Linux/macOS:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start the FastAPI server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Backend will be live at: `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).

---

### 2. Frontend Setup

In a new terminal:
```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
```
Frontend will be live at: `http://localhost:5173`.

---

## 🧪 Running Automated Tests

Run backend tests using `pytest`:
```bash
cd backend
.\venv\Scripts\pytest tests/test_api.py -v
```

---

## 🌐 Public Deployment Guide

### Deploying the Frontend (Vercel / Netlify)

1. Build command: `npm run build`
2. Output directory: `dist`
3. Set environment variable:
   ```env
   VITE_API_URL=https://your-backend-api.onrender.com
   ```

### Deploying the Backend (Render / Railway)

1. **Root Directory**: `backend`
2. **Environment**: `Python 3`
3. **Build Command**: `pip install -r requirements.txt`
4. **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

---

## 🔒 Security Best Practices

1. **API Key Isolation**: `OPENAI_API_KEY` / `GROQ_API_KEY` is loaded strictly on the backend via `python-dotenv` and is never forwarded to clients.
2. **No Frontend Secrets**: The frontend build bundle contains zero API keys or authentication credentials.
3. **CORS Enforcement**: Cross-Origin Resource Sharing is controlled and restrictable via the `CORS_ORIGINS` environment setting.
4. **Input Sanitization**: Pydantic validates payload length and type before forwarding requests to the LLM.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
