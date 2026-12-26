import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  try {
    if (!process.env.GROQ_API_KEY) return NextResponse.json({ error: "GROQ_API_KEY is not configured in the hosting environment." }, { status: 503 });
    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File)) return NextResponse.json({ error: "No audio recording was received." }, { status: 400 });
    if (audio.size > 20 * 1024 * 1024) return NextResponse.json({ error: "Recording is too large. Please use a shorter command." }, { status: 413 });
    const upstream = new FormData();
    upstream.append("file", audio, audio.name || "voice.webm");
    upstream.append("model", "whisper-large-v3-turbo");
    upstream.append("response_format", "json");
    const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { "Authorization": `Bearer ${process.env.GROQ_API_KEY}` }, body: upstream });
    const data = await r.json();
    if (!r.ok) return NextResponse.json({ error: data.error?.message || "Transcription service failed." }, { status: r.status });
    return NextResponse.json({ text: data.text || "" });
  } catch { return NextResponse.json({ error: "Speech recognition failed. Check your connection and try again." }, { status: 500 }); }
}