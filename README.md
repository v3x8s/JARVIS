# J.A.R.V.I.S. — Personal AI

An iPad-friendly Next.js web app using Groq for chat and transcription and ElevenLabs for speech generation.

## Deploy from an iPad

1. Upload the contents of this project to a GitHub repository (not the ZIP itself).
2. Import the repository into Vercel.
3. In Vercel Project Settings → Environment Variables, add:
   - `GROQ_API_KEY` — a newly generated Groq key (revoke any key previously pasted into chat).
   - `ELEVENLABS_API_KEY` — your ElevenLabs API key.
   - `ELEVENLABS_VOICE_ID` — `wDsJlOXPqcvIUKdLXjDs`
4. Deploy. The site uses server-side API routes; keys are never sent to browser code.
5. Open the deployed URL in Safari → Share → Add to Home Screen.

## Implemented in this starter

- Groq chat endpoint with short conversation context.
- ElevenLabs text-to-speech endpoint using the supplied voice ID.
- Groq Whisper transcription endpoint for recorded microphone audio.
- Responsive holographic-style interface and animated reactor.
- Local browser conversation history.
- Basic settings for speech and clearing local history.

## Important limitations

- This is an initial starter, not a fully tested production assistant.
- Conversation history is stored in this browser's local storage, not SQLite or cloud sync.
- Safari microphone recording support depends on browser permissions and audio codec support.
- Sidebar modules other than Home and Settings are informational and not implemented.
- It cannot control iPad apps or files.
- Configure API keys only as Vercel server-side environment variables. Never commit `.env` or share keys in chat.
