import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#0a0f0a",
  bgCard: "#0f1a0f",
  bgCard2: "#111c11",
  green: "#22c55e",
  greenDim: "#16a34a",
  greenGlow: "#15803d",
  teal: "#14b8a6",
  blue: "#3b82f6",
  amber: "#f59e0b",
  red: "#ef4444",
  text: "#e2e8f0",
  textMuted: "#94a3b8",
  border: "#1e3320",
  border2: "#243d24",
};

const WASTE_TYPES = {
  plastic: { color: "#3b82f6", icon: "🧴", decomp: "450 years", recyclable: true, bin: "Blue Bin", impact: "Microplastics contaminate oceans & food chains, affecting 700+ marine species.", disposal: "Rinse containers thoroughly. Remove caps separately. Crush to save space. Place in blue recycling bin.", co2: 2.1 },
  paper: { color: "#f59e0b", icon: "📄", decomp: "2–6 weeks", recyclable: true, bin: "Yellow Bin", impact: "Deforestation contributes 15% of global CO₂ emissions. Recycling saves 17 trees per ton.", disposal: "Keep dry and clean. Remove staples. Flatten boxes. Bundle newspapers. Place in yellow bin.", co2: 0.8 },
  glass: { color: "#14b8a6", icon: "🫙", decomp: "1 million years", recyclable: true, bin: "Green Bin", impact: "Glass takes over a million years to decompose but is 100% infinitely recyclable.", disposal: "Rinse clean. Sort by color if required locally. Never mix with ceramics. Place in green bin.", co2: 0.5 },
  metal: { color: "#8b5cf6", icon: "🥫", decomp: "50–200 years", recyclable: true, bin: "Blue Bin", impact: "Aluminum recycling uses 95% less energy than virgin production, saving 14MWh per ton.", disposal: "Rinse cans. Crush to save space. Remove lids or tape sharp edges. Place in blue bin.", co2: 1.4 },
  organic: { color: "#22c55e", icon: "🍎", decomp: "1–6 months", recyclable: false, bin: "Brown Bin", impact: "Organic waste in landfills produces methane, 25× more potent than CO₂ as a greenhouse gas.", disposal: "Use compost bin or home composter. Avoid meat in home compost. Rich fertilizer in 3 months.", co2: 0.3 },
  ewaste: { color: "#ef4444", icon: "💻", decomp: "Indefinite", recyclable: true, bin: "Red Bin (Special)", impact: "E-waste contains lead, mercury & cadmium. Only 17.4% is formally recycled globally.", disposal: "Never landfill. Take to certified e-waste center or manufacturer take-back program.", co2: 3.8 },
};

const WASTE_NAMES = Object.keys(WASTE_TYPES);

const BINS = [
  { id: "A", name: "Central Park", type: "Mixed Recycling", fill: 92, lat: 40.7829, lng: -73.9654, zone: "Zone 1" },
  { id: "B", name: "Main Street", type: "Organic Waste", fill: 25, lat: 40.7580, lng: -73.9855, zone: "Zone 2" },
  { id: "C", name: "Tech Hub", type: "E-Waste", fill: 67, lat: 40.7484, lng: -74.0059, zone: "Zone 1" },
  { id: "D", name: "North Mall", type: "Glass Only", fill: 45, lat: 40.7900, lng: -73.9500, zone: "Zone 3" },
  { id: "E", name: "Harbor View", type: "Paper & Cardboard", fill: 78, lat: 40.7000, lng: -74.0200, zone: "Zone 2" },
  { id: "F", name: "Green Lane", type: "Plastics", fill: 12, lat: 40.7200, lng: -73.9400, zone: "Zone 3" },
];

const BADGES = [
  { id: 1, name: "First Scan", icon: "🔍", desc: "Scanned your first item", earned: true },
  { id: 2, name: "Eco Warrior", icon: "🛡️", desc: "Recycled 10 items", earned: true },
  { id: 3, name: "Green Guardian", icon: "🌿", desc: "30-day streak", earned: true },
  { id: 4, name: "Ocean Saver", icon: "🌊", desc: "Prevented 5kg plastic", earned: false },
  { id: 5, name: "Zero Waste Hero", icon: "♻️", desc: "100% correct sorting", earned: false },
  { id: 6, name: "Carbon Crusher", icon: "⚡", desc: "Saved 50kg CO₂", earned: false },
];

const LEADERBOARD = [
  { rank: 1, name: "Priya Sharma", pts: 4820, streak: 42, avatar: "PS" },
  { rank: 2, name: "Alex Chen", pts: 4210, streak: 38, avatar: "AC" },
  { rank: 3, name: "You", pts: 3750, streak: 21, avatar: "ME", isMe: true },
  { rank: 4, name: "Jordan Lee", pts: 3200, streak: 15, avatar: "JL" },
  { rank: 5, name: "Sam Patel", pts: 2880, streak: 29, avatar: "SP" },
];

const CHAT_KB = [
  { q: ["pizza", "pizza box", "greasy"], a: "Pizza boxes are tricky! The bottom is usually contaminated with grease and cannot be recycled. Cut or tear off the clean top portion and recycle that. Compost or landfill the greasy bottom. When in doubt, throw it out of the recycling bin." },
  { q: ["battery", "batteries"], a: "Batteries are hazardous e-waste and should NEVER go in regular bins. Take them to a dedicated battery drop-off at supermarkets, electronics stores, or certified e-waste centers. Mixing batteries with general waste risks toxic leaks and fires." },
  { q: ["plastic bag", "polybag", "bag"], a: "Plastic bags are NOT accepted in kerbside recycling as they jam sorting machinery. Return them to supermarket bag drop-off points instead. Better yet, switch to reusable bags — one lasts 500+ uses!" },
  { q: ["glass", "jar", "bottle"], a: "Glass bottles and jars are infinitely recyclable! Rinse them clean and place in your green glass bin. Remove metal lids (recycle separately). Don't add broken glass, ceramics, or Pyrex — these contaminate glass streams." },
  { q: ["compost", "organic", "food"], a: "Food scraps, fruit/veg peels, coffee grounds, tea bags, eggshells — all great for compost! Avoid meat, fish, and dairy in home composters. Use your brown bin or set up a worm farm for nutrient-rich fertilizer in 8–12 weeks." },
  { q: ["cardboard", "box"], a: "Flatten cardboard boxes to save space and place in your recycling bin or bundle at kerb. Remove all tape and packing materials. Wet or heavily soiled cardboard should go in compost or general waste." },
  { q: ["recycle", "what can", "recyclable"], a: "Generally recyclable: paper, cardboard, glass bottles/jars, metal cans, most rigid plastics (1, 2, 5). Not recyclable: plastic bags, food-soiled containers, ceramics, nappies, polystyrene. When uncertain, use the EcoVision scanner!" },
  { q: ["hello", "hi", "hey"], a: "Hello! I'm EcoBot 🌱, your sustainability assistant. Ask me anything about recycling, waste sorting, composting, or eco tips. Let's make recycling simpler together!" },
];

function getAnswer(input) {
  const lower = input.toLowerCase();
  for (const entry of CHAT_KB) {
    if (entry.q.some(k => lower.includes(k))) return entry.a;
  }
  return "Great question! For accurate guidance, I recommend checking your local council's waste guidelines or using our AI scanner to identify your item. General tip: when in doubt, keep it out of recycling to avoid contamination. 🌱";
}

const NavItem = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{
    padding: "8px 16px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13,
    fontWeight: active ? 600 : 400, transition: "all 0.2s",
    background: active ? COLORS.green : "transparent",
    color: active ? "#0a0f0a" : COLORS.textMuted,
  }}>{label}</button>
);

const StatCard = ({ label, value, sub, color = COLORS.green, icon }) => (
  <div style={{
    background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16,
    padding: "20px 24px", display: "flex", flexDirection: "column", gap: 8,
    borderLeft: `3px solid ${color}`,
  }}>
    <div style={{ fontSize: 22 }}>{icon}</div>
    <div style={{ fontSize: 28, fontWeight: 700, color, fontFamily: "monospace" }}>{value}</div>
    <div style={{ fontSize: 13, color: COLORS.textMuted }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: COLORS.green, fontWeight: 600 }}>{sub}</div>}
  </div>
);

const BinCard = ({ bin, onUpdate }) => {
  const { fill } = bin;
  const urgent = fill >= 80;
  const warning = fill >= 50 && fill < 80;
  const statusColor = urgent ? COLORS.red : warning ? COLORS.amber : COLORS.green;
  const statusText = urgent ? "🚨 Urgent Pickup" : warning ? "⚠️ Check Soon" : "✅ Normal";

  return (
    <div style={{
      background: COLORS.bgCard, border: `1px solid ${urgent ? COLORS.red + "44" : COLORS.border2}`,
      borderRadius: 16, padding: 20, display: "flex", flexDirection: "column", gap: 12,
      boxShadow: urgent ? `0 0 20px ${COLORS.red}22` : "none",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 15 }}>Bin {bin.id}</div>
          <div style={{ fontSize: 12, color: COLORS.textMuted }}>{bin.name} · {bin.zone}</div>
        </div>
        <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 20, background: statusColor + "22", color: statusColor, fontWeight: 600 }}>{statusText}</span>
      </div>
      <div style={{ fontSize: 12, color: COLORS.textMuted }}>{bin.type}</div>
      <div style={{ position: "relative" }}>
        <div style={{ background: COLORS.border, borderRadius: 8, height: 10, overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: 8, width: `${fill}%`,
            background: urgent ? COLORS.red : warning ? COLORS.amber : COLORS.green,
            transition: "width 0.6s ease",
          }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <span style={{ fontSize: 11, color: COLORS.textMuted }}>Fill Level</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: statusColor }}>{fill}%</span>
        </div>
      </div>
      <input type="range" min={0} max={100} value={fill}
        onChange={e => onUpdate(bin.id, +e.target.value)}
        style={{ width: "100%", accentColor: statusColor }} />
    </div>
  );
};

const MiniBar = ({ label, value, max, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
    <div style={{ width: 70, fontSize: 12, color: COLORS.textMuted, textAlign: "right" }}>{label}</div>
    <div style={{ flex: 1, background: COLORS.border, borderRadius: 4, height: 6 }}>
      <div style={{ width: `${(value / max) * 100}%`, background: color, height: 6, borderRadius: 4, transition: "width 0.8s ease" }} />
    </div>
    <div style={{ width: 30, fontSize: 12, color: COLORS.text, fontWeight: 600 }}>{value}</div>
  </div>
);

export default function EcoVisionAI() {
  const [page, setPage] = useState("home");
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [bins, setBins] = useState(BINS);
  const [chatMsgs, setChatMsgs] = useState([{ from: "bot", text: "Hello! I'm EcoBot 🌱. Ask me about recycling, sorting waste, or sustainability tips!" }]);
  const [chatInput, setChatInput] = useState("");
  const [points, setPoints] = useState(3750);
  const [streak, setStreak] = useState(21);
  const [totalScanned, setTotalScanned] = useState(47);
  const [weeklyData] = useState([32, 45, 28, 61, 42, 55, 38]);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMsgs]);

  useEffect(() => {
    const interval = setInterval(() => {
      setBins(prev => prev.map(b => ({
        ...b,
        fill: Math.min(100, Math.max(0, b.fill + (Math.random() > 0.5 ? 1 : -1) * Math.round(Math.random() * 2)))
      })));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleImageUpload = useCallback((file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setScanResult(null);
    setScanning(true);
    setTimeout(() => {
      const type = WASTE_NAMES[Math.floor(Math.random() * WASTE_NAMES.length)];
      const confidence = Math.floor(Math.random() * 15 + 82);
      setScanResult({ type, confidence, ...WASTE_TYPES[type] });
      setScanning(false);
      setPoints(p => p + 50);
      setTotalScanned(t => t + 1);
    }, 2200);
  }, []);

  const sendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMsgs(prev => [...prev, { from: "user", text: userMsg }]);
    setTimeout(() => {
      setChatMsgs(prev => [...prev, { from: "bot", text: getAnswer(userMsg) }]);
    }, 600);
  };

  const updateBin = (id, val) => setBins(prev => prev.map(b => b.id === id ? { ...b, fill: val } : b));

  const recyclingRate = 73;
  const co2Saved = 124.5;
  const urgentBins = bins.filter(b => b.fill >= 80).length;

  const pages = ["home", "scanner", "dashboard", "bins", "rewards", "assistant"];
  const pageLabels = ["Home", "Scanner", "Dashboard", "Smart Bins", "Rewards", "EcoBot"];

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* Top nav */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: COLORS.bg + "ee", backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.border}`,
        padding: "12px 24px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
          <div style={{ fontSize: 24 }}>♻️</div>
          <span style={{ fontWeight: 800, fontSize: 16, color: COLORS.green, letterSpacing: -0.5 }}>EcoVision AI</span>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", flex: 1 }}>
          {pages.map((p, i) => <NavItem key={p} label={pageLabels[i]} active={page === p} onClick={() => setPage(p)} />)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {urgentBins > 0 && (
            <span style={{ fontSize: 11, padding: "3px 10px", background: COLORS.red + "22", color: COLORS.red, borderRadius: 20, fontWeight: 600 }}>
              🚨 {urgentBins} urgent bin{urgentBins > 1 ? "s" : ""}
            </span>
          )}
          <span style={{ fontSize: 12, padding: "4px 12px", background: COLORS.green + "22", color: COLORS.green, borderRadius: 20, fontWeight: 700 }}>
            🌿 {points.toLocaleString()} pts
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {/* ===== HOME ===== */}
        {page === "home" && (
          <div>
            {/* Hero */}
            <div style={{ textAlign: "center", padding: "60px 0 40px" }}>
              <div style={{ fontSize: 80, marginBottom: 16 }}>🌍</div>
              <h1 style={{ fontSize: 48, fontWeight: 900, margin: "0 0 16px", letterSpacing: -2, lineHeight: 1.1 }}>
                <span style={{ color: COLORS.green }}>Smart Waste</span><br />Intelligence
              </h1>
              <p style={{ fontSize: 18, color: COLORS.textMuted, maxWidth: 520, margin: "0 auto 32px", lineHeight: 1.7 }}>
                AI-powered waste classification, smart bin monitoring, and sustainability analytics — built for a cleaner planet.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={() => setPage("scanner")} style={{
                  padding: "14px 32px", borderRadius: 50, border: "none", cursor: "pointer",
                  background: COLORS.green, color: "#0a0f0a", fontWeight: 700, fontSize: 15,
                  transition: "all 0.2s",
                }}>Scan Waste Now →</button>
                <button onClick={() => setPage("dashboard")} style={{
                  padding: "14px 32px", borderRadius: 50, border: `1px solid ${COLORS.border2}`, cursor: "pointer",
                  background: "transparent", color: COLORS.text, fontWeight: 600, fontSize: 15,
                }}>View Dashboard</button>
              </div>
            </div>

            {/* Impact numbers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 48 }}>
              <StatCard icon="🗑️" label="Items Scanned" value={totalScanned.toLocaleString()} sub="+3 today" color={COLORS.green} />
              <StatCard icon="♻️" label="Recycling Rate" value={`${recyclingRate}%`} sub="↑ 8% this week" color={COLORS.teal} />
              <StatCard icon="🌿" label="CO₂ Saved (kg)" value={co2Saved.toFixed(1)} sub="vs landfill" color={COLORS.blue} />
              <StatCard icon="🔥" label="Day Streak" value={`${streak} days`} sub="Keep it up!" color={COLORS.amber} />
            </div>

            {/* Features */}
            <div style={{ marginBottom: 48 }}>
              <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24, color: COLORS.text }}>Platform Features</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
                {[
                  { icon: "🤖", title: "AI Classification", desc: "Upload any waste image and get instant AI-powered identification with 90%+ accuracy across 6 waste categories.", page: "scanner", color: COLORS.green },
                  { icon: "📡", title: "Smart Bin Monitor", desc: "Real-time fill-level monitoring across your city with overflow alerts and optimized collection routing.", page: "bins", color: COLORS.blue },
                  { icon: "📊", title: "Analytics Dashboard", desc: "Beautiful sustainability metrics, weekly trends, CO₂ tracking, and recycling performance visualization.", page: "dashboard", color: COLORS.teal },
                  { icon: "🏆", title: "Reward System", desc: "Earn green points, unlock eco badges, and climb the leaderboard as you build sustainable habits.", page: "rewards", color: COLORS.amber },
                  { icon: "💬", title: "EcoBot Assistant", desc: "AI chatbot answers all your recycling questions with accurate, actionable guidance 24/7.", page: "assistant", color: "#a78bfa" },
                  { icon: "🌱", title: "Impact Tracking", desc: "See the real-world impact of your actions — trees saved, ocean plastic prevented, CO₂ reduced.", page: "dashboard", color: COLORS.green },
                ].map(f => (
                  <div key={f.title} onClick={() => setPage(f.page)} style={{
                    background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16,
                    padding: 24, cursor: "pointer", transition: "all 0.2s",
                    borderTop: `3px solid ${f.color}`,
                  }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{f.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: COLORS.text }}>{f.title}</div>
                    <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6 }}>{f.desc}</div>
                    <div style={{ marginTop: 16, fontSize: 12, color: f.color, fontWeight: 600 }}>Explore →</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mission */}
            <div style={{
              background: `linear-gradient(135deg, ${COLORS.bgCard} 0%, #0d2010 100%)`,
              border: `1px solid ${COLORS.border2}`, borderRadius: 20, padding: 40, textAlign: "center",
            }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>🌊</div>
              <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>Our Mission</h2>
              <p style={{ fontSize: 16, color: COLORS.textMuted, maxWidth: 600, margin: "0 auto", lineHeight: 1.8 }}>
                EcoVision AI bridges the gap between intention and action in sustainable waste management. By making recycling intelligent, visible, and rewarding, we empower communities to reduce landfill waste by 60% and achieve net-zero waste targets by 2030.
              </p>
              <div style={{ display: "flex", gap: 32, justifyContent: "center", marginTop: 32, flexWrap: "wrap" }}>
                {[["1M+", "Scans/month"], ["60+", "Partner cities"], ["2030", "Net-zero target"], ["97%", "User satisfaction"]].map(([v, l]) => (
                  <div key={l} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.green }}>{v}</div>
                    <div style={{ fontSize: 12, color: COLORS.textMuted }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== SCANNER ===== */}
        {page === "scanner" && (
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>🤖 AI Waste Scanner</h1>
            <p style={{ color: COLORS.textMuted, marginBottom: 32 }}>Upload or capture a photo of any waste item for instant AI classification.</p>

            {/* Upload zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleImageUpload(e.dataTransfer.files[0]); }}
              style={{
                border: `2px dashed ${COLORS.border2}`, borderRadius: 20, padding: "48px 24px",
                textAlign: "center", cursor: "pointer", marginBottom: 24,
                background: imagePreview ? "transparent" : COLORS.bgCard,
                transition: "border-color 0.2s",
              }}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" style={{ maxHeight: 240, borderRadius: 12, objectFit: "contain" }} />
              ) : (
                <>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📸</div>
                  <div style={{ fontWeight: 600, color: COLORS.text, marginBottom: 8 }}>Drop image here or click to upload</div>
                  <div style={{ fontSize: 13, color: COLORS.textMuted }}>Supports JPG, PNG, WebP</div>
                </>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }}
              onChange={e => handleImageUpload(e.target.files[0])} />

            <div style={{ display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap" }}>
              <button onClick={() => fileInputRef.current?.click()} style={{
                flex: 1, padding: "14px 20px", borderRadius: 12, border: `1px solid ${COLORS.border2}`,
                background: COLORS.bgCard, color: COLORS.text, cursor: "pointer", fontWeight: 600, fontSize: 14,
              }}>📁 Upload Image</button>
              <button onClick={() => {
                const types = WASTE_NAMES;
                const type = types[Math.floor(Math.random() * types.length)];
                setImagePreview(null);
                setScanning(true);
                setScanResult(null);
                setTimeout(() => {
                  setScanResult({ type, confidence: Math.floor(Math.random() * 15 + 82), ...WASTE_TYPES[type] });
                  setScanning(false);
                  setPoints(p => p + 50);
                  setTotalScanned(t => t + 1);
                }, 2200);
              }} style={{
                flex: 1, padding: "14px 20px", borderRadius: 12, border: "none",
                background: COLORS.green, color: "#0a0f0a", cursor: "pointer", fontWeight: 700, fontSize: 14,
              }}>🎲 Demo Scan (Random)</button>
            </div>

            {scanning && (
              <div style={{ textAlign: "center", padding: "40px 24px", background: COLORS.bgCard, borderRadius: 20, border: `1px solid ${COLORS.border2}` }}>
                <div style={{ fontSize: 48, marginBottom: 16, animation: "spin 1s linear infinite" }}>⚙️</div>
                <div style={{ color: COLORS.green, fontWeight: 600 }}>Analyzing waste type...</div>
                <div style={{ color: COLORS.textMuted, fontSize: 13, marginTop: 8 }}>Running neural network classification</div>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </div>
            )}

            {scanResult && !scanning && (
              <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 20, overflow: "hidden" }}>
                {/* Header */}
                <div style={{
                  background: scanResult.color + "22", borderBottom: `1px solid ${scanResult.color}44`,
                  padding: "24px 28px", display: "flex", alignItems: "center", gap: 16,
                }}>
                  <div style={{ fontSize: 48 }}>{scanResult.icon}</div>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, textTransform: "capitalize" }}>{scanResult.type} Detected</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, padding: "2px 10px", background: COLORS.green + "22", color: COLORS.green, borderRadius: 20, fontWeight: 600 }}>
                        {scanResult.confidence}% Confidence
                      </span>
                      <span style={{ fontSize: 12, padding: "2px 10px", background: (scanResult.recyclable ? COLORS.green : COLORS.red) + "22", color: scanResult.recyclable ? COLORS.green : COLORS.red, borderRadius: 20, fontWeight: 600 }}>
                        {scanResult.recyclable ? "✅ Recyclable" : "❌ Non-recyclable"}
                      </span>
                      <span style={{ fontSize: 12, padding: "2px 10px", background: COLORS.blue + "22", color: COLORS.blue, borderRadius: 20, fontWeight: 600 }}>
                        +50 pts earned
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confidence meter */}
                <div style={{ padding: "16px 28px", borderBottom: `1px solid ${COLORS.border}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 12, color: COLORS.textMuted }}>
                    <span>Confidence Score</span><span style={{ fontWeight: 700, color: COLORS.green }}>{scanResult.confidence}%</span>
                  </div>
                  <div style={{ background: COLORS.border, borderRadius: 8, height: 8 }}>
                    <div style={{ width: `${scanResult.confidence}%`, background: COLORS.green, height: 8, borderRadius: 8 }} />
                  </div>
                </div>

                <div style={{ padding: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Decomposition Time</div>
                    <div style={{ fontWeight: 700, color: COLORS.text }}>{scanResult.decomp}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Suggested Bin</div>
                    <div style={{ fontWeight: 700, color: scanResult.color }}>{scanResult.bin}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>CO₂ Impact (kg/kg)</div>
                    <div style={{ fontWeight: 700, color: COLORS.amber }}>{scanResult.co2} kg</div>
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Environmental Impact</div>
                    <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>{scanResult.impact}</div>
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Disposal Method</div>
                    <div style={{ fontSize: 13, color: COLORS.text, lineHeight: 1.7, background: COLORS.green + "11", padding: "12px 16px", borderRadius: 10, borderLeft: `3px solid ${COLORS.green}` }}>
                      {scanResult.disposal}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== DASHBOARD ===== */}
        {page === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>📊 Sustainability Dashboard</h1>
            <p style={{ color: COLORS.textMuted, marginBottom: 32 }}>Real-time analytics and environmental impact metrics.</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
              <StatCard icon="🗑️" label="Total Items Processed" value="2,847" sub="↑ 12% this month" color={COLORS.green} />
              <StatCard icon="♻️" label="Recycling Rate" value={`${recyclingRate}%`} sub="City average: 45%" color={COLORS.teal} />
              <StatCard icon="🌿" label="CO₂ Reduced (kg)" value="1,240" sub="≈ 62 trees saved" color={COLORS.blue} />
              <StatCard icon="⭐" label="Cleanliness Score" value="8.4/10" sub="Top 15% globally" color={COLORS.amber} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
              {/* Weekly trend */}
              <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, padding: 24 }}>
                <div style={{ fontWeight: 700, marginBottom: 20 }}>Weekly Recycling Trend</div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                    <div key={day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <div style={{
                        width: "100%", background: i === 3 ? COLORS.green : COLORS.green + "55",
                        borderRadius: "4px 4px 0 0", height: `${(weeklyData[i] / 65) * 100}%`,
                        transition: "height 0.6s ease",
                      }} />
                      <div style={{ fontSize: 10, color: COLORS.textMuted }}>{day}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Waste breakdown */}
              <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, padding: 24 }}>
                <div style={{ fontWeight: 700, marginBottom: 20 }}>Waste Type Breakdown</div>
                {[
                  { label: "Plastic", value: 38, max: 50, color: COLORS.blue },
                  { label: "Paper", value: 27, max: 50, color: COLORS.amber },
                  { label: "Metal", value: 15, max: 50, color: "#8b5cf6" },
                  { label: "Glass", value: 12, max: 50, color: COLORS.teal },
                  { label: "Organic", value: 23, max: 50, color: COLORS.green },
                  { label: "E-waste", value: 6, max: 50, color: COLORS.red },
                ].map(d => <MiniBar key={d.label} {...d} />)}
              </div>
            </div>

            {/* Bin heatmap */}
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>Smart Bin Fill Overview</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {bins.map(bin => (
                  <div key={bin.id} style={{
                    flex: "1 1 120px", padding: "12px 16px", borderRadius: 12,
                    background: bin.fill >= 80 ? COLORS.red + "22" : bin.fill >= 50 ? COLORS.amber + "22" : COLORS.green + "22",
                    border: `1px solid ${bin.fill >= 80 ? COLORS.red : bin.fill >= 50 ? COLORS.amber : COLORS.green}44`,
                    textAlign: "center",
                  }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: bin.fill >= 80 ? COLORS.red : bin.fill >= 50 ? COLORS.amber : COLORS.green }}>{bin.fill}%</div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted }}>Bin {bin.id}</div>
                    <div style={{ fontSize: 10, color: COLORS.textMuted }}>{bin.name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Environmental impact cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              {[
                { icon: "🌲", label: "Trees Saved", value: "62", desc: "Equivalent paper recycled" },
                { icon: "💧", label: "Water Saved (L)", value: "18,400", desc: "Through recycling processes" },
                { icon: "⚡", label: "Energy Saved (kWh)", value: "3,200", desc: "vs. virgin production" },
                { icon: "🏭", label: "Landfill Diverted (kg)", value: "847", desc: "This month" },
              ].map(item => (
                <div key={item.label} style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, padding: 20 }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.green }}>{item.value}</div>
                  <div style={{ fontWeight: 600, color: COLORS.text, marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== SMART BINS ===== */}
        {page === "bins" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 12 }}>
              <div>
                <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>📡 Smart Bin Monitor</h1>
                <p style={{ color: COLORS.textMuted }}>Live fill-level monitoring with auto-refresh every 4 seconds.</p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ padding: "6px 14px", borderRadius: 20, background: COLORS.green + "22", color: COLORS.green, fontSize: 12, fontWeight: 600 }}>● Live</span>
                {urgentBins > 0 && <span style={{ padding: "6px 14px", borderRadius: 20, background: COLORS.red + "22", color: COLORS.red, fontSize: 12, fontWeight: 600 }}>🚨 {urgentBins} urgent</span>}
              </div>
            </div>

            {/* Alerts */}
            {bins.filter(b => b.fill >= 80).map(b => (
              <div key={b.id} style={{
                background: COLORS.red + "11", border: `1px solid ${COLORS.red}44`, borderRadius: 12,
                padding: "12px 20px", marginBottom: 12, display: "flex", alignItems: "center", gap: 12,
              }}>
                <span style={{ fontSize: 20 }}>🚨</span>
                <div>
                  <span style={{ fontWeight: 700, color: COLORS.red }}>OVERFLOW ALERT: </span>
                  <span style={{ color: COLORS.text }}>Bin {b.id} ({b.name}) is {b.fill}% full — immediate pickup required!</span>
                </div>
              </div>
            ))}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
              {bins.map(bin => <BinCard key={bin.id} bin={bin} onUpdate={updateBin} />)}
            </div>

            {/* Summary */}
            <div style={{ marginTop: 32, background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, padding: 24 }}>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>Collection Priority Queue</div>
              {[...bins].sort((a, b) => b.fill - a.fill).map((bin, i) => (
                <div key={bin.id} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
                  borderBottom: i < bins.length - 1 ? `1px solid ${COLORS.border}` : "none",
                }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: COLORS.border2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{i + 1}</div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600 }}>Bin {bin.id} — {bin.name}</span>
                    <span style={{ fontSize: 12, color: COLORS.textMuted, marginLeft: 8 }}>{bin.type}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 60, background: COLORS.border, borderRadius: 4, height: 4 }}>
                      <div style={{ width: `${bin.fill}%`, background: bin.fill >= 80 ? COLORS.red : bin.fill >= 50 ? COLORS.amber : COLORS.green, height: 4, borderRadius: 4 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: bin.fill >= 80 ? COLORS.red : bin.fill >= 50 ? COLORS.amber : COLORS.green, width: 32 }}>{bin.fill}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== REWARDS ===== */}
        {page === "rewards" && (
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>🏆 Rewards & Achievements</h1>
            <p style={{ color: COLORS.textMuted, marginBottom: 32 }}>Earn green points and unlock eco badges for sustainable actions.</p>

            {/* Profile card */}
            <div style={{
              background: `linear-gradient(135deg, #0d2010 0%, #091508 100%)`,
              border: `1px solid ${COLORS.border2}`, borderRadius: 20, padding: 28, marginBottom: 28,
              display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap",
            }}>
              <div style={{
                width: 72, height: 72, borderRadius: "50%", background: COLORS.green,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 28, fontWeight: 800, color: "#0a0f0a",
              }}>ME</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 20 }}>Eco Champion</div>
                <div style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 12 }}>Member since Jan 2024 · Rank #3 globally</div>
                <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                  <div><div style={{ fontSize: 22, fontWeight: 800, color: COLORS.green }}>{points.toLocaleString()}</div><div style={{ fontSize: 11, color: COLORS.textMuted }}>Green Points</div></div>
                  <div><div style={{ fontSize: 22, fontWeight: 800, color: COLORS.amber }}>{streak}</div><div style={{ fontSize: 11, color: COLORS.textMuted }}>Day Streak</div></div>
                  <div><div style={{ fontSize: 22, fontWeight: 800, color: COLORS.teal }}>{totalScanned}</div><div style={{ fontSize: 11, color: COLORS.textMuted }}>Items Scanned</div></div>
                  <div><div style={{ fontSize: 22, fontWeight: 800, color: COLORS.blue }}>3</div><div style={{ fontSize: 11, color: COLORS.textMuted }}>Badges Earned</div></div>
                </div>
              </div>
            </div>

            {/* Progress to next level */}
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontWeight: 600 }}>Progress to Eco Legend</span>
                <span style={{ fontSize: 13, color: COLORS.textMuted }}>{points.toLocaleString()} / 5,000 pts</span>
              </div>
              <div style={{ background: COLORS.border, borderRadius: 8, height: 10 }}>
                <div style={{ width: `${(points / 5000) * 100}%`, background: `linear-gradient(90deg, ${COLORS.green}, ${COLORS.teal})`, height: 10, borderRadius: 8 }} />
              </div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 8 }}>Scan {Math.ceil((5000 - points) / 50)} more items to reach Eco Legend status!</div>
            </div>

            {/* Badges */}
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Badges</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 32 }}>
              {BADGES.map(badge => (
                <div key={badge.id} style={{
                  background: badge.earned ? COLORS.bgCard : COLORS.bg,
                  border: `1px solid ${badge.earned ? COLORS.border2 : COLORS.border}`,
                  borderRadius: 16, padding: "20px 16px", textAlign: "center",
                  opacity: badge.earned ? 1 : 0.4,
                }}>
                  <div style={{ fontSize: 36, marginBottom: 8, filter: badge.earned ? "none" : "grayscale(1)" }}>{badge.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{badge.name}</div>
                  <div style={{ fontSize: 11, color: COLORS.textMuted }}>{badge.desc}</div>
                  {badge.earned && <div style={{ marginTop: 8, fontSize: 10, color: COLORS.green, fontWeight: 600 }}>✓ EARNED</div>}
                </div>
              ))}
            </div>

            {/* Leaderboard */}
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Global Leaderboard</h2>
            <div style={{ background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 16, overflow: "hidden" }}>
              {LEADERBOARD.map((user, i) => (
                <div key={user.rank} style={{
                  display: "flex", alignItems: "center", gap: 16, padding: "16px 24px",
                  borderBottom: i < LEADERBOARD.length - 1 ? `1px solid ${COLORS.border}` : "none",
                  background: user.isMe ? COLORS.green + "11" : "transparent",
                }}>
                  <div style={{ fontSize: 18, fontWeight: 800, width: 28, color: user.rank === 1 ? "#fbbf24" : user.rank === 2 ? "#94a3b8" : user.rank === 3 ? "#cd7c2e" : COLORS.textMuted }}>
                    {user.rank === 1 ? "🥇" : user.rank === 2 ? "🥈" : user.rank === 3 ? "🥉" : `#${user.rank}`}
                  </div>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: user.isMe ? COLORS.green : COLORS.border2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: user.isMe ? "#0a0f0a" : COLORS.text }}>
                    {user.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: user.isMe ? COLORS.green : COLORS.text }}>{user.name}{user.isMe && " (You)"}</div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted }}>🔥 {user.streak} day streak</div>
                  </div>
                  <div style={{ fontWeight: 700, color: COLORS.green }}>{user.pts.toLocaleString()} pts</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== ECOBOT ===== */}
        {page === "assistant" && (
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>💬 EcoBot Assistant</h1>
            <p style={{ color: COLORS.textMuted, marginBottom: 24 }}>Ask anything about recycling, waste sorting, or sustainability.</p>

            {/* Quick prompts */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {["Can pizza boxes be recycled?", "Where do batteries go?", "How to compost food waste?", "What is e-waste?"].map(q => (
                <button key={q} onClick={() => {
                  setChatMsgs(prev => [...prev, { from: "user", text: q }]);
                  setTimeout(() => setChatMsgs(prev => [...prev, { from: "bot", text: getAnswer(q) }]), 600);
                }} style={{
                  padding: "6px 14px", borderRadius: 20, border: `1px solid ${COLORS.border2}`,
                  background: COLORS.bgCard, color: COLORS.textMuted, cursor: "pointer", fontSize: 12,
                }}>{q}</button>
              ))}
            </div>

            {/* Chat window */}
            <div style={{
              background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 20,
              height: 440, display: "flex", flexDirection: "column", overflow: "hidden",
            }}>
              <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                {chatMsgs.map((msg, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start" }}>
                    {msg.from === "bot" && <div style={{ fontSize: 20, marginRight: 8, alignSelf: "flex-end" }}>🌱</div>}
                    <div style={{
                      maxWidth: "78%", padding: "10px 16px", borderRadius: 16,
                      background: msg.from === "user" ? COLORS.green : COLORS.bg,
                      color: msg.from === "user" ? "#0a0f0a" : COLORS.text,
                      fontSize: 14, lineHeight: 1.6,
                      borderBottomRightRadius: msg.from === "user" ? 4 : 16,
                      borderBottomLeftRadius: msg.from === "bot" ? 4 : 16,
                    }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div style={{ padding: "12px 16px", borderTop: `1px solid ${COLORS.border}`, display: "flex", gap: 10 }}>
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  placeholder="Ask about recycling, composting, waste sorting..."
                  style={{
                    flex: 1, padding: "10px 16px", borderRadius: 24, border: `1px solid ${COLORS.border2}`,
                    background: COLORS.bg, color: COLORS.text, fontSize: 14, outline: "none",
                  }}
                />
                <button onClick={sendChat} style={{
                  padding: "10px 20px", borderRadius: 24, border: "none",
                  background: COLORS.green, color: "#0a0f0a", cursor: "pointer", fontWeight: 700, fontSize: 14,
                }}>Send</button>
              </div>
            </div>
            <div style={{ marginTop: 16, padding: 16, background: COLORS.bgCard, border: `1px solid ${COLORS.border2}`, borderRadius: 12 }}>
              <div style={{ fontSize: 12, color: COLORS.textMuted }}>💡 <strong style={{ color: COLORS.text }}>Pro tip:</strong> For complex items, use the AI Scanner for 95%+ accuracy classification instead of asking EcoBot.</div>
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <div style={{ borderTop: `1px solid ${COLORS.border}`, padding: "24px", textAlign: "center" }}>
        <div style={{ fontSize: 13, color: COLORS.textMuted }}>
          ♻️ <strong style={{ color: COLORS.green }}>EcoVision AI</strong> — Smart Waste Intelligence System &nbsp;·&nbsp;
          Built for hackathons &amp; a cleaner planet &nbsp;·&nbsp;
          <span style={{ color: COLORS.green }}>Making recycling intelligent</span>
        </div>
      </div>
    </div>
  );
}
