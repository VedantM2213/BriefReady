# BriefReady

Paste a vague client request and get a draft brief you can edit. Every confirmed point carries the client's own words as proof.

Built by **Binary Minds** for Hack the Future, Round 2.

- **Tanishka Jogle:** frontend and design (`frontend/`)
- **Vedant Malavade:** backend and AI (`backend/`)

## How it works

1. The user pastes a client's message.
2. The AI lists the points it finds, each with a quote.
3. Our code searches the message for every quote. No match means the point is left out.
4. Our rules flag vague words and list the details nobody mentioned.
5. The user edits the brief, then copies it or the questions for the client.

## Technology

React, TypeScript, Vite and Tailwind CSS on the frontend. Python, FastAPI and Pydantic on the backend. GPT-OSS 120B on Groq reads the message, with GPT-OSS 20B as backup. Hosted on Vercel.

## Run it on your computer

You need Python 3.12 or newer, Node.js 22 or newer and a [Groq API key](https://console.groq.com/keys).

Backend, in one terminal (Windows):

    cd backend
    py -m venv .venv
    .\.venv\Scripts\python -m pip install -r requirements-dev.txt
    copy .env.example .env
    .\.venv\Scripts\python -m uvicorn main:app --reload

Put your key in `backend/.env` before the last command.

Frontend, in a second terminal:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. Run the backend tests with `.\.venv\Scripts\python -m pytest`.

## Privacy

Messages are sent to Groq to be read. Our server does not store or log them. The latest brief is kept in the user's own browser until they delete it.

## Disclosure

Claude, an AI assistant by Anthropic, drafted the code from our Round 1 plan and explained it to us. We planned the product, reviewed and tested the code, and put it online. The frontend started from the official Vite React template. Other libraries are listed in `backend/requirements.txt` and `frontend/package.json`.