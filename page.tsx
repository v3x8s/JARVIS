 "use client";
import { useEffect, useRef, useState } from "react";
import { Activity, Cpu, Folder, Globe2, Home, Mic, Monitor, Radio, Settings, Volume2, VolumeX, Send, Square, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Mode = "IDLE" | "LISTENING" | "PROCESSING" | "SPEAKING" | "ERROR";

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("IDLE");
  const [busy, setBusy] = useState(false);
  const [speak, setSpeak] = useState(true);
  const [error, setError] = useState("");
  const [section, setSection] = useState("HOME");
  const [micSupported, setMicSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMicSupported(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined");
    try { const saved = localStorage.getItem("jarvis-history"); if (saved) setMessages(JSON.parse(saved)); } catch {}
  }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { try { localStorage.setItem("jarvis-history", JSON.stringify(messages.slice(-40))); } catch {} }, [messages]);

  async function speakText(text: string) {
    if (!speak) return;
    try {
      setMode("SPEAKING");
      const res = await fetch("/api/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (!res.ok) throw new Error((await res.json()).error || "Voice generation failed.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = url;
        audioRef.current.onended = () => { URL.revokeObjectURL(url); setMode("IDLE"); };
        await audioRef.current.play();
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not play speech."); setMode("ERROR"); }
  }

  async function sendMessage(text = input) {
    const clean = text.trim();
    if (!clean || busy) return;
    const next = [...messages, { role: "user" as const, content: clean }];
    setMessages(next); setInput(""); setBusy(true); setMode("PROCESSING"); setError("");
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-16) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed.");
      const answer = String(data.reply || "I couldn't generate a response.");
      setMessages([...next, { role: "assistant", content: answer }]);
      setBusy(false);
      await speakText(answer);
      if (!speak) setMode("IDLE");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setMode("ERROR"); setBusy(false);
    }
  }

  async function startRecording() {
    if (!micSupported || listening || busy) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder; chunksRef.current = [];
      recorder.ondataavailable = e => { if (e.data.size) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        setListening(false); setMode("PROCESSING");
        stream.getTracks().forEach(t => t.stop()); streamRef.current = null;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (!blob.size) { setMode("IDLE"); return; }
        try {
          const form = new FormData(); form.append("audio", blob, "voice.webm");
          const r = await fetch("/api/transcribe", { method: "POST", body: form });
          const d = await r.json();
          if (!r.ok) throw new Error(d.error || "Transcription failed.");
          if (d.text?.trim()) await sendMessage(d.text);
          else { setError("I didn't catch that. Please try again."); setMode("ERROR"); }
        } catch (e) { setError(e instanceof Error ? e.message : "Microphone transcription failed."); setMode("ERROR"); }
      };
      recorder.start(); setListening(true); setMode("LISTENING");
    } catch { setError("Microphone permission was denied or unavailable. Check Safari microphone permissions."); setMode("ERROR"); }
  }
  function stopRecording() { recorderRef.current?.stop(); }
  function stopSpeaking() { if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; } setMode("IDLE"); }
  function clearHistory() { setMessages([]); localStorage.removeItem("jarvis-history"); setError(""); }

  const nav = [
    ["HOME", Home], ["SYSTEM", Cpu], ["FILES", Folder], ["BROWSER", Globe2],
    ["MEDIA", Radio], ["COMMUNICATION", Activity], ["SETTINGS", Settings]
  ] as const;

  return <main className="shell">
    <div className="topline"><div className="brand"><span className="brandname">J.A.R.V.I.S.</span><span className="tagline">JUST A RATHER VERY INTELLIGENT SYSTEM</span></div><div className="topstatus"><span className="liveDot"/> AI CORE ONLINE</div></div>
    <div className="layout">
      <aside className="sidebar">{nav.map(([name, Icon]) => <button key={name} className={section===name?"nav active":"nav"} onClick={()=>setSection(name)}><Icon size={18}/><span>{name}</span></button>)}<div className="sidefoot">PERSONAL INTELLIGENCE<br/><b>V 1.0 / ONLINE</b></div></aside>
      <section className="main">
        <div className="welcome"><div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div><h1>{section==="HOME"?"Good day, sir.":section}</h1><p>{section==="HOME"?"All core systems are standing by. How may I assist?":section==="SETTINGS"?"Voice and conversation controls.":`${section} module selected. This module is not yet available.`}</p></div>
        {section==="HOME" ? <>
          <div className={`reactorWrap ${mode.toLowerCase()}`}><div className="orbit orbit1"/><div className="orbit orbit2"/><div className="orbit orbit3"/><div className="orbit orbit4"/><div className="core"><div className="coreInner"><span>J</span></div></div><div className="crosshair horizontal"/><div className="crosshair vertical"/></div>
          <div className="modeLabel"><span className="liveDot"/>{mode==="IDLE"?"SYSTEMS ONLINE":mode==="LISTENING"?"LISTENING…":mode==="PROCESSING"?"PROCESSING REQUEST…":mode==="SPEAKING"?"SPEAKING…":"ATTENTION REQUIRED"}</div>
          <div className="conversation"><div className="conversationHead">CONVERSATION LOG <button onClick={clearHistory}>CLEAR</button></div><div className="messages">{messages.length===0?<div className="empty">Awaiting your instruction, sir.</div>:messages.map((m,i)=><div className={`msg ${m.role}`} key={i}><small>{m.role==="user"?"YOU":"J.A.R.V.I.S."}</small><p>{m.content}</p></div>)}<div ref={messagesEndRef}/></div></div>
        </> : section==="SETTINGS" ? <div className="settings"><div className="settingrow"><div><b>VOICE OUTPUT</b><small>Speak responses using your configured ElevenLabs voice.</small></div><button className="toggle" onClick={()=>setSpeak(!speak)}>{speak?"ON":"OFF"}</button></div><div className="settingrow"><div><b>CONVERSATION MEMORY</b><small>Recent chat history is stored on this device.</small></div><button className="outline" onClick={clearHistory}>CLEAR HISTORY</button></div><div className="settingrow"><div><b>MICROPHONE</b><small>{micSupported?"Browser microphone available when permission is granted.":"This browser does not support audio recording."}</small></div></div><div className="notice">API credentials are configured securely by the project owner on the hosting provider. They are never entered into this page.</div></div> : <div className="settings"><div className="notice">{section} controls are not implemented in this initial release. The navigation is informational, not a working computer-control integration.</div></div>}
      </section>
      <aside className="rightpanel"><div className="panelTitle">SYSTEM STATUS <span>////</span></div><div className="statusrow"><Cpu/><div><b>AI CORE</b><small>GROQ API</small></div><i className="statusBadge">READY*</i></div><div className="statusrow"><Volume2/><div><b>VOICE ENGINE</b><small>ELEVENLABS</small></div><i className="statusBadge">READY*</i></div><div className="statusrow"><Monitor/><div><b>PLATFORM</b><small>IPAD / WEB</small></div><i className="statusBadge">ACTIVE</i></div><div className="globe"><Globe2 size={94}/><span>GLOBAL NETWORK</span></div><div className="footnote">* API readiness is confirmed only after credentials are configured and a request succeeds.</div></aside>
    </div>
    <div className="commandbar">
      <button className="micbtn" onClick={listening?stopRecording:startRecording} disabled={!micSupported||busy} aria-label="Microphone">{listening?<Square/>:<Mic/>}</button>
      <form onSubmit={e=>{e.preventDefault();sendMessage();}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Enter a command or ask J.A.R.V.I.S.…"/><button type="submit" disabled={!input.trim()||busy}><Send/></button></form>
      <button className="soundbtn" onClick={speak?stopSpeaking:()=>setSpeak(true)} title={speak?"Stop speech":"Enable speech"}>{speak?<Volume2/>:<VolumeX/>}</button>
    </div>
    {error&&<div className="errorToast"><span>{error}</span><button onClick={()=>{setError("");setMode("IDLE");}}><X size={16}/></button></div>}
    <audio ref={audioRef}/>
    <div className="bottomline"><span>J.A.R.V.I.S. / PERSONAL AI</span><span>USER CONTROL ENABLED · SECURE BY DESIGN</span></div>
  </main>;
}