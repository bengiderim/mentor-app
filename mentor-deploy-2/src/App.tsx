import { useState, useEffect, useRef, useCallback } from "react";

const CREATURES = [
  {e:"🐺",n:"Wolf"},{e:"🦊",n:"Fox"},{e:"🐉",n:"Dragon"},{e:"🦁",n:"Lion"},
  {e:"🐻",n:"Bear"},{e:"🦋",n:"Butterfly"},{e:"🦄",n:"Unicorn"},{e:"🐙",n:"Octopus"},
  {e:"🦕",n:"Dino"},{e:"🐸",n:"Frog"},{e:"🦝",n:"Raccoon"},{e:"🦚",n:"Peacock"},
  {e:"🦔",n:"Hedgehog"},{e:"🐬",n:"Dolphin"},{e:"🐧",n:"Penguin"},{e:"🦖",n:"Rex"},
];
const AURA = ["#6d28d9","#1d4ed8","#0f766e","#b91c1c","#b45309","#9d174d","#0e7490","#4d7c0f"];
const ACCS = ["✨","🌙","⚡","🔥","💫","👑","🍄","🌈","🎭","❄️","🌿","🎪"];
const SYMS = [{e:"🧠"},{e:"⭐"},{e:"⚡"},{e:"💎"},{e:"🔮"},{e:"🌊"},{e:"🎯"},{e:"🦋"}];

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'DM Sans',sans-serif;background:#060916;}
  input::placeholder{color:rgba(255,255,255,0.22);}
  input:focus{outline:none;}
  button{font-family:'DM Sans',sans-serif;}
  ::-webkit-scrollbar{width:3px;}
  ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:2px;}
  @keyframes drift{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
  @keyframes glow-pulse{0%,100%{opacity:.5}50%{opacity:1}}
  @keyframes slide-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fade-in{from{opacity:0}to{opacity:1}}
  @keyframes dot-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
  @keyframes star-twinkle{0%,100%{opacity:.12}50%{opacity:.55}}
  @keyframes orb-breathe{0%,100%{transform:scale(1);filter:blur(40px)}50%{transform:scale(1.15);filter:blur(52px)}}
`;

const shuffle = (a: any[]): any[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

async function gemini(apiKey: string, parts: any[]): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts }] }),
    }
  );
  const d = await res.json();
  if (d.error) throw new Error(d.error.message);
  return d.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

function Stars() {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {[...Array(50)].map((_, i) => (
        <div key={i} style={{ position: "absolute", left: `${(i * 73 + 17) % 100}%`, top: `${(i * 47 + 11) % 100}%`, width: i % 7 === 0 ? 2 : 1, height: i % 7 === 0 ? 2 : 1, borderRadius: "50%", background: "white", animation: `star-twinkle ${2.5 + i % 3}s ease-in-out infinite`, animationDelay: `${(i * 0.15) % 3}s`, opacity: .12 }} />
      ))}
    </div>
  );
}

function Av({ av, size = 42 }: { av: any; size?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", flexShrink: 0, background: `radial-gradient(circle at 38% 32%, ${av.color}dd, ${av.color}55)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * .43, position: "relative", boxShadow: `0 0 ${size * .5}px ${av.color}60, inset 0 1px 0 rgba(255,255,255,.25)`, border: `1.5px solid ${av.color}99` }}>
      {av.c.e}
      {av.a && <span style={{ position: "absolute", top: -size * .1, right: -size * .06, fontSize: size * .26, lineHeight: "1" }}>{av.a}</span>}
    </div>
  );
}

function Breathe({ name, onDone, overlay = false }: { name: string; onDone: () => void; overlay?: boolean }) {
  const PH = [
    { d: 4, lbl: "Breathe In", hint: "Slowly...", col: "#22d3ee", sc: 1.5 },
    { d: 2, lbl: "Hold", hint: "Still...", col: "#a78bfa", sc: 1.5 },
    { d: 4, lbl: "Breathe Out", hint: "Release...", col: "#34d399", sc: .6 },
  ];
  const [pi, setPi] = useState(0);
  const [t, setT] = useState(PH[0].d);
  const [cy, setCy] = useState(0);
  const ph = PH[pi];

  useEffect(() => {
    const id = setTimeout(() => {
      if (t > 1) { setT(p => p - 1); return; }
      const nx = (pi + 1) % 3, nc = pi === 2 ? cy + 1 : cy;
      if (nc >= 1 && nx === 0) { setTimeout(onDone, 700); return; }
      setPi(nx); setCy(nc); setT(PH[nx].d);
    }, 1000);
    return () => clearTimeout(id);
  }, [t, pi, cy]);

  return (
    <div style={{ position: overlay ? "fixed" : "static", inset: 0, zIndex: overlay ? 300 : undefined, background: "radial-gradient(ellipse at 50% 45%, #0c1535 0%, #040810 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: overlay ? undefined : "100vh", color: "white" }}>
      <Stars />
      <div style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", background: `${ph.col}18`, filter: "blur(60px)", animation: "orb-breathe 6s ease-in-out infinite", top: "20%", left: "30%", pointerEvents: "none" }} />
      <p style={{ fontSize: 13, color: "rgba(255,255,255,.4)", marginBottom: 4, zIndex: 1, position: "relative" }}>{overlay ? `take a moment, ${name}` : `ready, ${name}?`}</p>
      <p style={{ fontSize: 12, color: "rgba(255,255,255,.25)", marginBottom: 60, zIndex: 1, position: "relative" }}>{overlay ? "one breath before continuing" : "one breath to begin"}</p>
      <div style={{ position: "relative", width: 200, height: 200, marginBottom: 44, zIndex: 1 }}>
        {[1, 2, 3].map(r => <div key={r} style={{ position: "absolute", inset: -(r * 16), borderRadius: "50%", border: `1px solid ${ph.col}`, opacity: .04 + r * .035, transform: `scale(${ph.sc})`, transition: `transform ${ph.d}s cubic-bezier(.4,0,.2,1)` }} />)}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 38% 32%, ${ph.col}cc, ${ph.col}44 55%, transparent)`, transform: `scale(${ph.sc})`, transition: `transform ${ph.d}s cubic-bezier(.4,0,.2,1), background 1s`, boxShadow: `0 0 50px ${ph.col}55`, border: `1px solid ${ph.col}99`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,.85)" }}>{ph.lbl}</span>
          <span style={{ fontSize: 38, fontWeight: 700, color: "white" }}>{t}</span>
        </div>
        {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 5, height: 5, borderRadius: "50%", background: ph.col, opacity: .5, transform: `rotate(${(i / 6) * 360}deg) translateX(${100 * ph.sc}px) translateY(-50%)`, transition: `transform ${ph.d}s cubic-bezier(.4,0,.2,1)` }} />)}
      </div>
      <p style={{ fontSize: 12, color: "rgba(255,255,255,.3)", fontStyle: "italic", zIndex: 1 }}>{ph.hint}</p>
      <div style={{ display: "flex", gap: 7, marginTop: 24, zIndex: 1 }}>
        {PH.map((p, i) => <div key={i} style={{ height: 5, width: i === pi ? 22 : 5, borderRadius: 3, background: i === pi ? p.col : "rgba(255,255,255,.15)", transition: "all .35s" }} />)}
      </div>
    </div>
  );
}

export default function App() {
  const [sc, setSc] = useState("apikey");
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem("gk") || "");
  const [apiErr, setApiErr] = useState("");
  const [apiTesting, setApiTesting] = useState(false);
  const [name, setName] = useState("");
  const [sym, setSym] = useState(SYMS[0]);
  const [av, setAv] = useState({ c: CREATURES[2], color: "#6d28d9", a: "✨" });
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [docB64, setDocB64] = useState("");
  const [docMime, setDocMime] = useState("");
  const [page, setPage] = useState(1);
  const [cache, setCache] = useState<Record<number, any>>({});
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("learn");
  const [focus, setFocus] = useState("green");
  const [breatheOn, setBreatheOn] = useState(false);
  const [msgs, setMsgs] = useState<{ r: string; t: string }[]>([]);
  const [inp, setInp] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [gMode, setGMode] = useState("memory");
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[][]>([]);
  const [mSel, setMSel] = useState<{ item: string; side: string } | null>(null);
  const [mDone, setMDone] = useState<{ l: string; r: string }[]>([]);
  const [mRight, setMRight] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const flipLock = useRef(false);
  const chatBot = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadCache = useCallback((data: any) => {
    setMsgs([{ r: "ai", t: data.question }]);
    const pairs = data.mem || [];
    const all = pairs.flatMap((p: any) => [
      { id: `f${p.id}`, pid: p.id, s: "f", tx: p.f },
      { id: `b${p.id}`, pid: p.id, s: "b", tx: p.b },
    ]);
    setCards(shuffle(all)); setFlipped([]); setMatched([]);
    setMSel(null); setMDone([]);
    if (data.match) setMRight(shuffle(data.match.map((p: any) => p.r)));
  }, []);

  const analyze = useCallback(async (p: number) => {
    if (cache[p]) { loadCache(cache[p]); return; }
    if (busy || !docB64) return;
    setBusy(true);
    try {
      const docPart = { inline_data: { mime_type: docMime, data: docB64 } };
      const prompt = `Analyze page ${p}. Return ONLY raw JSON no markdown:
{"summary":"2-3 sentence plain overview","terms":[{"term":"","def":"short definition","ex":"real-world example","fact":"surprising cultural or historical fact"}],"question":"one provocative open-ended brainstorming question","mem":[{"id":1,"f":"concept","b":"meaning"}],"match":[{"l":"concept","r":"example"}]}
4 terms, 8 mem pairs, 5 match pairs.`;
      const raw = await gemini(apiKey, [docPart, { text: prompt }]);
      const m = raw.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("no json");
      const data = JSON.parse(m[0]);
      setCache(prev => ({ ...prev, [p]: data }));
      loadCache(data);
    } catch (e) { console.error(e); }
    finally { setBusy(false); }
  }, [docB64, docMime, cache, busy, loadCache, apiKey]);

  useEffect(() => { if (sc === "main" && docB64) analyze(page); }, [page, sc]);
  useEffect(() => { chatBot.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const testKey = async () => {
    if (!apiKey.trim()) return;
    setApiTesting(true); setApiErr("");
    try {
      await gemini(apiKey.trim(), [{ text: "Say hi in one word." }]);
      sessionStorage.setItem("gk", apiKey.trim());
      setSc("welcome");
    } catch { setApiErr("Key geçersiz veya hata oluştu — tekrar dene."); }
    finally { setApiTesting(false); }
  };

  const handleFile = (f: File) => {
    if (!f) return;
    setFileUrl(URL.createObjectURL(f)); setDocMime(f.type);
    const r = new FileReader();
    r.onloadend = () => { setDocB64((r.result as string).split(",")[1]); setSc("avatar"); };
    r.readAsDataURL(f);
  };

  const send = async () => {
    if (!inp.trim() || chatBusy) return;
    const tx = inp.trim(); setInp("");
    setMsgs(p => [...p, { r: "user", t: tx }]); setChatBusy(true);
    try {
      const docPart = { inline_data: { mime_type: docMime, data: docB64 } };
      const hist = msgs.map(m => `${m.r === "ai" ? "Mentor" : name}: ${m.t}`).join("\n");
      const reply = await gemini(apiKey, [docPart, { text: `Socratic mentor page ${page}. NEVER give answers—only deeper questions. Warm, brief. 2 sentences + 1 question.\n${hist}\n${name}: ${tx}\nMentor:` }]);
      setMsgs(p => [...p, { r: "ai", t: reply }]);
    } catch { setMsgs(p => [...p, { r: "ai", t: "What do you think about that?" }]); }
    finally { setChatBusy(false); }
  };

  const flip = (uid: string) => {
    if (flipLock.current || flipped.includes(uid) || matched.some(m => m.includes(uid))) return;
    const nf = [...flipped, uid]; setFlipped(nf);
    if (nf.length === 2) {
      flipLock.current = true;
      const [a, b] = nf.map(id => cards.find(c => c.id === id));
      if (a.pid === b.pid && a.s !== b.s) { setMatched(p => [...p, nf]); setFlipped([]); flipLock.current = false; }
      else setTimeout(() => { setFlipped([]); flipLock.current = false; }, 800);
    }
  };

  const matchClick = (item: string, side: string) => {
    if (mDone.some(d => d.l === item || d.r === item)) return;
    if (!mSel) { setMSel({ item, side }); return; }
    if (mSel.side === side) { setMSel({ item, side }); return; }
    const pairs = (cache[page]?.match || []);
    const ok = pairs.some((p: any) => (mSel.side === "left" && mSel.item === p.l && item === p.r) || (mSel.side === "right" && mSel.item === p.r && item === p.l));
    if (ok) { const l = mSel.side === "left" ? mSel.item : item, r = mSel.side === "right" ? mSel.item : item; setMDone(p => [...p, { l, r }]); }
    setMSel(null);
  };

  const data = cache[page];
  const BG = "radial-gradient(ellipse at 50% 30%, #0c1535 0%, #040810 100%)";
  const glass = (ex: any = {}) => ({ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)", borderRadius: 14, ...ex });
  const tabBtn = (active: boolean, col: string): React.CSSProperties => ({ flex: 1, padding: "10px 4px", border: "none", cursor: "pointer", background: active ? `${col}1a` : "transparent", color: active ? col : "rgba(255,255,255,.3)", fontSize: 11.5, fontWeight: active ? 700 : 400, borderBottom: active ? `2px solid ${col}` : "2px solid transparent", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" });

  if (sc === "apikey") return (
    <div style={{ minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center", color: "white", padding: 20, position: "relative", overflow: "hidden" }}>
      <style>{CSS}</style><Stars />
      <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "#6d28d922", filter: "blur(80px)", top: "-10%", left: "-5%", pointerEvents: "none" }} />
      <div style={{ maxWidth: 420, width: "100%", position: "relative", zIndex: 1, animation: "slide-up .5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 60, marginBottom: 12, animation: "drift 4s ease-in-out infinite", display: "inline-block" }}>🔑</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 30, fontWeight: 800, background: "linear-gradient(135deg, #e0e7ff, #a5b4fc, #67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>MENTOR</h1>
          <p style={{ color: "rgba(255,255,255,.35)", fontSize: 13, marginTop: 4 }}>Gemini API key gerekiyor — tamamen ücretsiz</p>
        </div>
        <div style={{ ...glass({ borderRadius: 20, padding: 28 }) }}>
          <div style={{ background: "rgba(34,197,94,.08)", border: "1px solid rgba(34,197,94,.2)", borderRadius: 12, padding: "13px 16px", marginBottom: 22, fontSize: 12.5, color: "rgba(255,255,255,.7)", lineHeight: 1.7 }}>
            <strong style={{ color: "#4ade80" }}>Ücretsiz key nasıl alınır (2 dakika):</strong><br />
            1. <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" style={{ color: "#67e8f9", textDecoration: "none" }}>aistudio.google.com/apikey</a> adresine git<br />
            2. Google hesabınla giriş yap<br />
            3. <strong style={{ color: "white" }}>"Create API Key"</strong> tıkla → kopyala<br />
            4. Aşağıya yapıştır
          </div>
          <label style={{ fontSize: 10, color: "rgba(255,255,255,.4)", letterSpacing: ".1em", textTransform: "uppercase" as const, fontWeight: 600, display: "block", marginBottom: 8 }}>Gemini API Key</label>
          <input value={apiKey} onChange={e => setApiKey(e.target.value)} onKeyDown={e => e.key === "Enter" && testKey()} placeholder="AIza..." type="password" style={{ width: "100%", padding: "12px 15px", borderRadius: 11, background: "rgba(255,255,255,.06)", border: `1px solid ${apiErr ? "#ef4444" : "rgba(255,255,255,.09)"}`, color: "white", fontSize: 14, display: "block", marginBottom: 8, fontFamily: "monospace" }} />
          {apiErr && <p style={{ fontSize: 11.5, color: "#f87171", marginBottom: 10 }}>{apiErr}</p>}
          <p style={{ fontSize: 11, color: "rgba(255,255,255,.22)", marginBottom: 18 }}>Key sadece bu tarayıcı oturumunda tutulur.</p>
          <button onClick={testKey} disabled={!apiKey.trim() || apiTesting} style={{ width: "100%", padding: 14, borderRadius: 12, border: "none", cursor: apiKey.trim() ? "pointer" : "not-allowed", background: apiKey.trim() ? "linear-gradient(135deg, #6d28d9, #0e7490)" : "rgba(255,255,255,.07)", color: "white", fontSize: 15, fontWeight: 600, boxShadow: apiKey.trim() ? "0 4px 24px rgba(109,40,217,.5)" : "none", transition: "all .25s" }}>
            {apiTesting ? "Test ediliyor…" : "Başla →"}
          </button>
        </div>
      </div>
    </div>
  );

  if (sc === "welcome") return (
    <div style={{ minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center", color: "white", padding: 20, position: "relative", overflow: "hidden" }}>
      <style>{CSS}</style><Stars />
      <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: `${av.color}22`, filter: "blur(80px)", top: "-10%", left: "-5%", pointerEvents: "none" }} />
      <div style={{ maxWidth: 420, width: "100%", position: "relative", zIndex: 1, animation: "slide-up .6s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 72, animation: "drift 4s ease-in-out infinite", display: "inline-block", filter: `drop-shadow(0 0 20px ${av.color}88)` }}>{sym.e}</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 38, fontWeight: 800, letterSpacing: "-.02em", marginTop: 12, background: "linear-gradient(135deg, #e0e7ff 0%, #a5b4fc 50%, #67e8f9 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>MENTOR</h1>
          <p style={{ color: "rgba(255,255,255,.35)", fontSize: 13, letterSpacing: ".06em", fontWeight: 300, marginTop: 2 }}>YOUR STUDY COMPANION</p>
        </div>
        <div style={{ ...glass({ borderRadius: 20, padding: 28 }) }}>
          <label style={{ fontSize: 10, color: "rgba(255,255,255,.4)", letterSpacing: ".1em", textTransform: "uppercase" as const, fontWeight: 600, display: "block", marginBottom: 8 }}>Your name</label>
          <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && name.trim() && setSc("upload")} placeholder="What should I call you?" style={{ width: "100%", padding: "12px 15px", borderRadius: 11, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.09)", color: "white", fontSize: 15, display: "block", marginBottom: 22 }} />
          <label style={{ fontSize: 10, color: "rgba(255,255,255,.4)", letterSpacing: ".1em", textTransform: "uppercase" as const, fontWeight: 600, display: "block", marginBottom: 10 }}>Your symbol</label>
          <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8, marginBottom: 26 }}>
            {SYMS.map(s => <button key={s.e} onClick={() => setSym(s)} style={{ width: 48, height: 48, borderRadius: 11, fontSize: 21, cursor: "pointer", background: sym.e === s.e ? `${av.color}28` : "rgba(255,255,255,.04)", border: sym.e === s.e ? `2px solid ${av.color}bb` : "2px solid rgba(255,255,255,.05)", transition: "all .18s" }}>{s.e}</button>)}
          </div>
          <button onClick={() => name.trim() && setSc("upload")} disabled={!name.trim()} style={{ width: "100%", padding: 14, borderRadius: 12, border: "none", cursor: name.trim() ? "pointer" : "not-allowed", background: name.trim() ? `linear-gradient(135deg, ${av.color}, #0e7490)` : "rgba(255,255,255,.07)", color: "white", fontSize: 15, fontWeight: 600, boxShadow: name.trim() ? `0 4px 24px ${av.color}50` : "none", transition: "all .25s" }}>Continue →</button>
        </div>
      </div>
    </div>
  );

  if (sc === "upload") return (
    <div style={{ minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center", color: "white", padding: 20, position: "relative", overflow: "hidden" }}>
      <style>{CSS}</style><Stars />
      <div style={{ maxWidth: 480, width: "100%", textAlign: "center", position: "relative", zIndex: 1, animation: "slide-up .5s ease" }}>
        <Av av={av} size={62} />
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 700, marginTop: 16, marginBottom: 4 }}>Hello, {name} {sym.e}</h2>
        <p style={{ color: "rgba(255,255,255,.35)", fontSize: 13, marginBottom: 40 }}>Upload your study document to begin</p>
        <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }} onClick={() => fileRef.current?.click()} style={{ ...glass({ borderRadius: 20, padding: "56px 40px", cursor: "pointer", border: drag ? `2px dashed ${av.color}88` : "2px dashed rgba(255,255,255,.12)", background: drag ? `${av.color}10` : "rgba(255,255,255,.03)", transition: "all .22s" }) }} onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = `${av.color}0d`} onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,.03)"}>
          <div style={{ fontSize: 50, animation: "drift 3s ease-in-out infinite", display: "inline-block", marginBottom: 14 }}>📄</div>
          <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 5 }}>Drop your file here or click to browse</p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,.3)" }}>PDF or image — any study material works</p>
        </div>
        <input ref={fileRef} type="file" accept="application/pdf,image/*" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} style={{ display: "none" }} />
      </div>
    </div>
  );

  if (sc === "avatar") return (
    <div style={{ minHeight: "100vh", background: BG, color: "white", padding: 24, overflowY: "auto", position: "relative" }}>
      <style>{CSS}</style><Stars />
      <div style={{ maxWidth: 500, margin: "0 auto", paddingBottom: 48, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", padding: "28px 0 24px" }}>
          <Av av={av} size={86} />
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, marginTop: 14, marginBottom: 3 }}>Build your avatar</h2>
          <p style={{ color: "rgba(255,255,255,.3)", fontSize: 12 }}>Your identity throughout your learning journey</p>
        </div>
        {[
          { lbl: "Pick your creature", el: <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>{CREATURES.map(c => <button key={c.e} onClick={() => setAv(p => ({ ...p, c }))} style={{ width: 46, height: 46, fontSize: 21, borderRadius: 10, cursor: "pointer", background: av.c.e === c.e ? `${av.color}30` : "rgba(255,255,255,.04)", border: av.c.e === c.e ? `2px solid ${av.color}cc` : "2px solid transparent", transition: "all .15s" }}>{c.e}</button>)}</div> },
          { lbl: "Aura colour", el: <div style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>{AURA.map(col => <button key={col} onClick={() => setAv(p => ({ ...p, color: col }))} style={{ width: 32, height: 32, borderRadius: "50%", background: col, cursor: "pointer", border: av.color === col ? "3px solid white" : "3px solid transparent", boxShadow: av.color === col ? `0 0 16px ${col}cc` : "none", transition: "all .2s" }} />)}</div> },
          { lbl: "Accessory", el: <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>{ACCS.map(a => <button key={a} onClick={() => setAv(p => ({ ...p, a }))} style={{ width: 46, height: 46, fontSize: 21, borderRadius: 10, cursor: "pointer", background: av.a === a ? "rgba(165,243,252,.12)" : "rgba(255,255,255,.04)", border: av.a === a ? "2px solid rgba(165,243,252,.5)" : "2px solid transparent", transition: "all .15s" }}>{a}</button>)}</div> },
        ].map((s, i) => (
          <div key={i} style={{ ...glass({ borderRadius: 16, padding: 18, marginBottom: 10 }), animation: `slide-up ${.4 + i * .1}s ease` }}>
            <p style={{ fontSize: 10, color: "rgba(255,255,255,.35)", textTransform: "uppercase" as const, letterSpacing: ".1em", fontWeight: 600, marginBottom: 13 }}>{s.lbl}</p>
            {s.el}
          </div>
        ))}
        <button onClick={() => setSc("breathing")} style={{ width: "100%", padding: 14, borderRadius: 13, border: "none", marginTop: 6, background: `linear-gradient(135deg, ${av.color}, #0e7490)`, color: "white", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: `0 6px 28px ${av.color}55` }}>Looking good, {name}! Let's begin →</button>
      </div>
    </div>
  );

  if (sc === "breathing") return <Breathe name={name} onDone={() => setSc("main")} />;

  return (
    <div style={{ height: "100vh", display: "flex", background: "#060916", color: "white", overflow: "hidden", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{CSS}</style>
      {breatheOn && <div style={{ position: "fixed", inset: 0, zIndex: 300 }}><Breathe name={name} overlay onDone={() => { setBreatheOn(false); setFocus("green"); }} /></div>}

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, borderRight: "1px solid rgba(255,255,255,.06)" }}>
        <div style={{ padding: "9px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,.05)", background: "rgba(255,255,255,.015)", flexShrink: 0 }}>
          <Av av={av} size={28} />
          <span style={{ fontSize: 12.5, color: "rgba(255,255,255,.4)", fontWeight: 500, flex: 1 }}>{name}'s session</span>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} style={{ width: 27, height: 27, borderRadius: 7, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.09)", color: "rgba(255,255,255,.6)", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,.35)", minWidth: 52, textAlign: "center" }}>p.{page}</span>
            <button onClick={() => setPage(p => p + 1)} style={{ width: 27, height: 27, borderRadius: 7, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.09)", color: "rgba(255,255,255,.6)", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
          </div>
        </div>
        <div style={{ flex: 1, overflow: "hidden", background: "#080b18", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {fileUrl && (docMime === "application/pdf" ? <iframe src={fileUrl} style={{ width: "100%", height: "100%", border: "none" }} /> : <img src={fileUrl} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} alt="" />)}
        </div>
      </div>

      <div style={{ width: 368, display: "flex", flexDirection: "column", background: "#080b18" }}>
        <div style={{ padding: "11px 13px", borderBottom: "1px solid rgba(255,255,255,.05)", background: `linear-gradient(135deg, ${av.color}14, rgba(14,116,144,.08))`, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <span style={{ fontSize: 19 }}>{sym.e}</span>
              <div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 12.5, fontWeight: 700, letterSpacing: ".04em" }}>MENTOR</div>
                <div style={{ fontSize: 9.5, color: "rgba(255,255,255,.3)", display: "flex", alignItems: "center", gap: 4 }}>
                  {busy ? <><span style={{ width: 5, height: 5, borderRadius: "50%", background: "#a78bfa", display: "inline-block", animation: "glow-pulse .9s infinite" }} />ANALYSING</> : `PAGE ${page} · READY`}
                </div>
              </div>
            </div>
            <Av av={av} size={32} />
          </div>
        </div>

        <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,.05)", flexShrink: 0, padding: "0 6px", gap: 3 }}>
          {[{ id: "learn", lbl: "📚 Learn", col: "#60a5fa" }, { id: "chat", lbl: "💬 Chat", col: "#34d399" }, { id: "play", lbl: "🎮 Play", col: "#fb923c" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={tabBtn(tab === t.id, t.col)}>{t.lbl}</button>
          ))}
        </div>

        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {tab === "learn" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 13 }}>
              {busy ? <div style={{ textAlign: "center", paddingTop: 64, color: "rgba(255,255,255,.25)" }}><div style={{ fontSize: 34, marginBottom: 14, animation: "drift 2s ease-in-out infinite", display: "inline-block" }}>🔍</div><p style={{ fontSize: 12.5 }}>Reading your document…</p></div>
                : data ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 11, animation: "fade-in .4s ease" }}>
                    <div style={{ ...glass({ padding: 13, borderLeft: "3px solid #60a5fa" }) }}>
                      <div style={{ fontSize: 9.5, fontWeight: 700, color: "#60a5fa", textTransform: "uppercase" as const, letterSpacing: ".1em", marginBottom: 7 }}>📋 Summary</div>
                      <p style={{ fontSize: 12.5, lineHeight: 1.68, color: "rgba(255,255,255,.72)" }}>{data.summary}</p>
                    </div>
                    <div style={{ fontSize: 9.5, fontWeight: 700, color: "#a78bfa", textTransform: "uppercase" as const, letterSpacing: ".1em", padding: "4px 2px" }}>🔑 Key Concepts</div>
                    {data.terms?.map((t: any, i: number) => (
                      <div key={i} style={{ ...glass({ padding: 12, borderLeft: `3px solid ${av.color}99` }) }}>
                        <div style={{ fontWeight: 700, fontSize: 12.5, color: "#c4b5fd", marginBottom: 5 }}>{t.term}</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,.62)", lineHeight: 1.58, marginBottom: 5 }}>{t.def}</div>
                        <div style={{ fontSize: 11, color: "rgba(255,255,255,.38)", marginBottom: t.fact ? 6 : 0, display: "flex", gap: 5 }}><span>💡</span><span>{t.ex}</span></div>
                        {t.fact && <div style={{ fontSize: 11, color: "#fbbf24", background: "rgba(251,191,36,.07)", border: "1px solid rgba(251,191,36,.13)", borderRadius: 8, padding: "7px 10px", lineHeight: 1.55, display: "flex", gap: 5 }}><span style={{ flexShrink: 0 }}>🌍</span><span>{t.fact}</span></div>}
                      </div>
                    ))}
                  </div>
                ) : <div style={{ textAlign: "center", paddingTop: 64, color: "rgba(255,255,255,.18)", fontSize: 12.5 }}><div style={{ fontSize: 34, marginBottom: 12 }}>📄</div>Upload a document to unlock learning</div>}
            </div>
          )}

          {tab === "chat" && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div style={{ padding: "7px 13px", borderBottom: "1px solid rgba(255,255,255,.04)", display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>
                <span style={{ fontSize: 10.5, color: "rgba(255,255,255,.3)", flex: 1, fontWeight: 500 }}>FOCUS STATUS</span>
                <button onClick={() => { setFocus("red"); setBreatheOn(true); }} style={{ width: 20, height: 20, borderRadius: "50%", cursor: "pointer", transition: "all .2s", background: focus === "red" ? "#ef4444" : "rgba(239,68,68,.18)", border: "1.5px solid #ef4444", boxShadow: focus === "red" ? "0 0 12px #ef444488" : "none" }} />
                <button onClick={() => setFocus("green")} style={{ width: 20, height: 20, borderRadius: "50%", cursor: "pointer", transition: "all .2s", background: focus === "green" ? "#22c55e" : "rgba(34,197,94,.18)", border: "1.5px solid #22c55e", boxShadow: focus === "green" ? "0 0 12px #22c55e88" : "none" }} />
                <span style={{ fontSize: 9.5, color: focus === "green" ? "#22c55e" : "#ef4444", fontWeight: 600, minWidth: 52 }}>{focus === "green" ? "FOCUSED ✓" : "RESTING"}</span>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "12px 13px", display: "flex", flexDirection: "column", gap: 10 }}>
                {msgs.length === 0 && !busy && <div style={{ textAlign: "center", paddingTop: 44, color: "rgba(255,255,255,.2)", fontSize: 12 }}><div style={{ fontSize: 26, marginBottom: 8 }}>💬</div>Questions appear after document analysis</div>}
                {msgs.map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, flexDirection: m.r === "user" ? "row-reverse" : "row", alignItems: "flex-end" }}>
                    {m.r === "ai" && <span style={{ fontSize: 15, flexShrink: 0 }}>{sym.e}</span>}
                    <div style={{ maxWidth: "83%", padding: "9px 12px", borderRadius: 11, fontSize: 12.5, lineHeight: 1.62, background: m.r === "ai" ? "rgba(96,165,250,.08)" : `${av.color}1a`, border: m.r === "ai" ? "1px solid rgba(96,165,250,.13)" : `1px solid ${av.color}30`, color: "rgba(255,255,255,.8)" }}>{m.t}</div>
                  </div>
                ))}
                {chatBusy && <div style={{ display: "flex", gap: 8 }}><span style={{ fontSize: 15 }}>{sym.e}</span><div style={{ padding: "9px 13px", background: "rgba(96,165,250,.07)", borderRadius: 11, display: "flex", gap: 4 }}>{[0, 1, 2].map(j => <span key={j} style={{ width: 5, height: 5, borderRadius: "50%", background: "#60a5fa", display: "block", animation: `dot-bounce 1.1s infinite`, animationDelay: `${j * .18}s` }} />)}</div></div>}
                <div ref={chatBot} />
              </div>
              <div style={{ padding: "9px 10px", borderTop: "1px solid rgba(255,255,255,.05)", flexShrink: 0 }}>
                <div style={{ display: "flex", gap: 7 }}>
                  <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Share your thoughts…" style={{ flex: 1, padding: "9px 13px", borderRadius: 10, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.08)", color: "white", fontSize: 12.5 }} />
                  <button onClick={send} disabled={!inp.trim() || chatBusy} style={{ width: 37, height: 37, borderRadius: 10, border: "none", flexShrink: 0, background: inp.trim() ? `linear-gradient(135deg, ${av.color}, #0e7490)` : "rgba(255,255,255,.06)", color: "white", cursor: inp.trim() ? "pointer" : "not-allowed", fontSize: 15 }}>→</button>
                </div>
              </div>
            </div>
          )}

          {tab === "play" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 13 }}>
              {!data ? <div style={{ textAlign: "center", paddingTop: 56, color: "rgba(255,255,255,.2)", fontSize: 12.5 }}><div style={{ fontSize: 34, marginBottom: 10, animation: "drift 2.5s ease-in-out infinite", display: "inline-block" }}>🎮</div><p>Games unlock after document analysis</p></div> : (
                <>
                  <div style={{ display: "flex", gap: 7, marginBottom: 14 }}>
                    {[{ id: "memory", lbl: "🃏 Memory", col: "#f59e0b" }, { id: "match", lbl: "🔗 Match", col: "#fb923c" }].map(m => <button key={m.id} onClick={() => setGMode(m.id)} style={{ flex: 1, padding: "8px 4px", borderRadius: 9, border: "none", background: gMode === m.id ? `${m.col}1c` : "rgba(255,255,255,.04)", color: gMode === m.id ? m.col : "rgba(255,255,255,.3)", fontSize: 11.5, fontWeight: gMode === m.id ? 700 : 400, cursor: "pointer", borderBottom: gMode === m.id ? `2px solid ${m.col}` : "2px solid transparent", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" }}>{m.lbl}</button>)}
                  </div>
                  {gMode === "memory" && (
                    <>
                      {matched.length === cards.length / 2 && cards.length > 0 && <div style={{ ...glass({ borderRadius: 10, padding: "10px 13px", marginBottom: 11, textAlign: "center", border: "1px solid rgba(34,197,94,.22)", background: "rgba(34,197,94,.08)" }) }}><span style={{ color: "#22c55e", fontWeight: 700, fontSize: 12.5 }}>🎉 All matched! Well done!</span></div>}
                      <p style={{ fontSize: 11, color: "rgba(255,255,255,.28)", textAlign: "center", marginBottom: 11 }}>Flip cards to match terms ↔ definitions</p>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
                        {cards.map(c => { const isF = flipped.includes(c.id), isM = matched.some(m => m.includes(c.id)); return <div key={c.id} onClick={() => flip(c.id)} style={{ height: 70, borderRadius: 9, cursor: isM ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 7, textAlign: "center", fontSize: 10.5, lineHeight: 1.4, transition: "all .28s", background: isM ? "rgba(34,197,94,.12)" : isF ? `${av.color}20` : "rgba(255,255,255,.04)", border: isM ? "1px solid rgba(34,197,94,.3)" : isF ? `1px solid ${av.color}55` : "1px solid rgba(255,255,255,.07)", color: (isF || isM) ? "rgba(255,255,255,.82)" : "transparent" }}>{(isF || isM) ? c.tx : <span style={{ color: "rgba(255,255,255,.18)", fontSize: 18 }}>?</span>}</div>; })}
                      </div>
                      <button onClick={() => { setFlipped([]); setMatched([]); flipLock.current = false; setCards(shuffle(cards)); }} style={{ width: "100%", marginTop: 13, padding: "8px", borderRadius: 9, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)", color: "rgba(255,255,255,.3)", cursor: "pointer", fontSize: 10.5, fontFamily: "'DM Sans',sans-serif" }}>Shuffle & Reset</button>
                    </>
                  )}
                  {gMode === "match" && (() => {
                    const pairs = data.match || [];
                    return (
                      <>
                        {mDone.length === pairs.length && pairs.length > 0 && <div style={{ ...glass({ borderRadius: 10, padding: "10px 13px", marginBottom: 11, textAlign: "center", border: "1px solid rgba(34,197,94,.22)", background: "rgba(34,197,94,.08)" }) }}><span style={{ color: "#22c55e", fontWeight: 700, fontSize: 12.5 }}>🎉 Perfect score!</span></div>}
                        <p style={{ fontSize: 11, color: "rgba(255,255,255,.28)", textAlign: "center", marginBottom: 11 }}>Click concept → then its match</p>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                          <div>
                            <div style={{ fontSize: 9, color: "rgba(255,255,255,.2)", textTransform: "uppercase" as const, letterSpacing: ".1em", textAlign: "center", marginBottom: 7, fontWeight: 700 }}>Concepts</div>
                            {pairs.map((p: any, i: number) => { const done = mDone.some(d => d.l === p.l), sel = mSel?.side === "left" && mSel?.item === p.l; return <div key={i} onClick={() => !done && matchClick(p.l, "left")} style={{ padding: "8px 10px", marginBottom: 6, borderRadius: 8, fontSize: 11, lineHeight: 1.4, cursor: done ? "default" : "pointer", transition: "all .2s", background: done ? "rgba(34,197,94,.1)" : sel ? `${av.color}25` : "rgba(255,255,255,.04)", border: done ? "1px solid rgba(34,197,94,.22)" : sel ? `1px solid ${av.color}66` : "1px solid rgba(255,255,255,.07)", color: done ? "#22c55e" : "rgba(255,255,255,.72)" }}>{p.l}</div>; })}
                          </div>
                          <div>
                            <div style={{ fontSize: 9, color: "rgba(255,255,255,.2)", textTransform: "uppercase" as const, letterSpacing: ".1em", textAlign: "center", marginBottom: 7, fontWeight: 700 }}>Matches</div>
                            {mRight.map((r, i) => { const done = mDone.some(d => d.r === r), sel = mSel?.side === "right" && mSel?.item === r; return <div key={i} onClick={() => !done && matchClick(r, "right")} style={{ padding: "8px 10px", marginBottom: 6, borderRadius: 8, fontSize: 11, lineHeight: 1.4, cursor: done ? "default" : "pointer", transition: "all .2s", background: done ? "rgba(34,197,94,.1)" : sel ? "rgba(251,191,36,.15)" : "rgba(255,255,255,.04)", border: done ? "1px solid rgba(34,197,94,.22)" : sel ? "1px solid rgba(251,191,36,.5)" : "1px solid rgba(255,255,255,.07)", color: done ? "#22c55e" : "rgba(255,255,255,.72)" }}>{r}</div>; })}
                          </div>
                        </div>
                        <button onClick={() => { setMDone([]); setMSel(null); setMRight(shuffle(pairs.map((p: any) => p.r))); }} style={{ width: "100%", marginTop: 10, padding: "8px", borderRadius: 9, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)", color: "rgba(255,255,255,.3)", cursor: "pointer", fontSize: 10.5, fontFamily: "'DM Sans',sans-serif" }}>Reset</button>
                      </>
                    );
                  })()}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
