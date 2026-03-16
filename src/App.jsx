import { useState, useEffect, useRef } from "react";
import logo from "./assets/femtoclaw_logo_64.png";

const BRAND = {
  name: "FemtoClaw",
  tagline: "MCU AI Assistant",
  subtitle:
    "Ultra-lightweight AI Assistant : talks on Telegram & Discord, runs on bare metal.",

  githubUrl: "https://github.com/samiul000/femtoclaw",

  colors: {
    bg: "#080202", // ← Main background
    bgCard: "#110404", // ← Card/panel background
    bgBorder: "#2E1212", // ← Border color
    accent: "#FF2233", // ← Primary neon red accent
    accentDim: "#CC1122", // ← Slightly dimmer accent
    accentGlow: "rgba(255,34,51,0.15)", // ← Glow/tint
    cyan: "#FF6B35", // ← Secondary accent (orange-red)
    amber: "#FFB300", // ← Warning/tertiary accent
    textPrimary: "#F5E8E8", // ← Main text
    textMuted: "#947c7c", // ← Muted/dimmed text
    textCode: "#F4A0A8", // ← Code text color
  },
};
// ============================================================

// Terminal typewriter lines
const TERMINAL_LINES = [
  { text: "python femtoclaw.py", type: "cmd" },
  { text: "✓ FemtoClaw GUI launched", type: "success" },
  { text: "✓ PlatformIO found", type: "success" },
  { text: "✓ USB devices detected: /dev/ttyACM0 (ESP32-C3)", type: "info" },
  { text: "$ Flash tab → board: esp32c3 → Compile →  Flash", type: "cmd" },
  { text: "✓ Firmware flashed successfully (1.1 MB)", type: "success" },
  { text: "femtoclaw> wifi MyNetwork secret", type: "prompt" },
  { text: "✓ WiFi connected (IP: 192.168.1.42)", type: "success" },
  { text: "femtoclaw> set llm_provider openrouter", type: "prompt" },
  { text: "femtoclaw> set llm_model openai/gpt-4o-mini", type: "prompt" },
  { text: "femtoclaw> chat Hello, what can you do?", type: "prompt" },
  {
    text: "[femtoclaw] I can answer questions via Telegram & Discord, remember context across reboots.",
    type: "agent",
  },
  { text: "femtoclaw> chat Turn on led", type: "prompt" },
  {
    text: "[femtoclaw] Done! The led is on.",
    type: "agent",
  },
];

const LINE_COLORS = {
  cmd: "#F4A0A8",
  success: "#FF2233",
  info: "#FF6B35",
  prompt: "#F5E8E8",
  agent: "#CE93D8",
  error: "#FF6B6B",
};

const BOARDS = [
  {
    name: "ESP32-C3 Super Mini",
    env: "esp32c3",
    flash: ".bin via esptool",
    badge: "✅ Tested",
    note: "Tiny USB-C · RISC-V",
  },
  {
    name: "ESP32 WROOM/WROVER",
    env: "esp32",
    flash: ".bin via esptool",
    badge: "✓ Supported",
    note: "Generic devkit",
  },
  {
    name: "ESP32-S3",
    env: "esp32s3",
    flash: ".bin via esptool",
    badge: "✓ Supported",
    note: "Dual-core LX7",
  },
  {
    name: "ESP32-C3",
    env: "esp32c3",
    flash: ".bin via esptool",
    badge: "✓ Supported",
    note: "RISC-V single core",
  },
  {
    name: "Raspberry Pi Pico W",
    env: "picow",
    flash: ".uf2 drag-drop",
    badge: "✓ Supported",
    note: "RP2040 + CYW43439",
  },
];

const PROVIDERS = [
  { name: "OpenRouter", color: "#FF6B6B", note: "Many models" },
  { name: "OpenAI", color: "#10A37F", note: "GPT-4o, mini" },
  { name: "Anthropic", color: "#C07B54", note: "Claude 3.5" },
  { name: "DeepSeek", color: "#4A90E2", note: "DeepSeek V3" },
  { name: "Groq", color: "#F5A623", note: "Fast · free tier" },
  { name: "Zhipu GLM", color: "#9B59B6", note: "GLM-4" },
  { name: "Ollama", color: "#2ECC71", note: "Local models" },
];

const FEATURES = [
  {
    icon: "⚡",
    title: "Flash & Compile",
    desc: "Browse your .cpp source, hit Compile — PlatformIO builds it live. Auto-generates platformio.ini. One-click flash via esptool or UF2 drag-drop for Pico W.",
    tags: ["PlatformIO", "esptool", "UF2"],
  },
  {
    icon: "🖥",
    title: "UART Terminal",
    desc: "Full Linux-style serial terminal with color-coded output per event type, ↑/↓ command history, Tab completion, and real-time streaming — zero buffering lag.",
    tags: ["Color-coded", "Tab complete", "Real-time"],
  },
  {
    icon: "⚙️",
    title: "LLM & WiFi",
    desc: "Configure SSID, API keys, provider, model, temperature, max tokens — push to board over UART without re-flashing. Quick presets for popular models.",
    tags: ["Hot-push config", "7 providers", "No reflash"],
  },
  {
    icon: "💬",
    title: "Channels",
    desc: "GUI-managed Telegram & Discord bot tokens, allow-lists, channel IDs. One-click push all channel configs. Shell equivalent hints shown inline.",
    tags: ["Telegram", "Discord", "Allow-lists"],
  },
   {
    icon: "🔌",
    title: "Control",
    desc: "Configure board hardware using Markdown file. One-click push board configs. Shell equivalent hints shown inline.",
    tags: ["Hardware", "Board Config", "Control board"],
  },
];

const STATS = [
  { value: "~46KB", label: "RAM footprint (NEW)" },
  { value: "~1MB", label: "Flash size" },
  { value: "<2s", label: "Boot time" },
  { value: "7", label: "LLM providers" },
  { value: "5", label: "Board targets" },
  { value: "0", label: "Heap allocations" },
];

// Typewriter hook
function useTypewriter(lines, speed = 28) {
  const [displayed, setDisplayed] = useState([]);
  const [charBuf, setCharBuf] = useState("");
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [pausing, setPausing] = useState(false);

  useEffect(() => {
    if (pausing) {
      const t = setTimeout(() => {
        setPausing(false);
        setDisplayed((d) => [
          ...d,
          { text: charBuf, type: lines[lineIdx].type },
        ]);
        setCharBuf("");
        setLineIdx((i) => (i + 1) % lines.length);
        setCharIdx(0);
        if (lineIdx === lines.length - 1) setDisplayed([]);
      }, 380);
      return () => clearTimeout(t);
    }
    if (lineIdx >= lines.length) return;
    const line = lines[lineIdx];
    if (charIdx < line.text.length) {
      const t = setTimeout(
        () => {
          setCharBuf((b) => b + line.text[charIdx]);
          setCharIdx((i) => i + 1);
        },
        speed + Math.random() * 20,
      );
      return () => clearTimeout(t);
    } else {
      setPausing(true);
    }
  }, [charIdx, lineIdx, pausing, charBuf, lines, speed]);

  return { displayed, current: charBuf, currentType: lines[lineIdx]?.type };
}

// Nav
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: "0 2rem",
        height: "3.5rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: scrolled ? "rgba(8,2,2,0.94)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? `1px solid ${BRAND.colors.bgBorder}` : "none",
        transition: "all 0.3s ease",
      }}
    >
      <a
        href="#"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          textDecoration: "none",
        }}
      >
        <span
          style={{ fontSize: "1.3rem", filter: "drop-shadow(0 0 8px #FF2233)" }}
        >
          <img src={logo} alt="FemtoClaw" style={{ height: 45 }} />
        </span>
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontWeight: 700,
            fontSize: "1.05rem",
            color: BRAND.colors.accent,
            letterSpacing: "0.05em",
          }}
        >
          {BRAND.name}
        </span>
      </a>
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        {/* Nav links — add/remove as needed */}
        <a href="#features" style={navLinkStyle}>
          Features
        </a>
        <a href="#quickstart" style={navLinkStyle}>
          Quick Start
        </a>
        <a
          href={BRAND.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={navBtnStyle}
        >
          <GithubIcon /> GitHub
        </a>
      </div>
    </nav>
  );
}

const navLinkStyle = {
  fontFamily: "'Space Mono', monospace",
  fontSize: "0.75rem",
  color: BRAND.colors.textMuted,
  textDecoration: "none",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  transition: "color 0.2s",
};

const navBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.4rem",
  fontFamily: "'Space Mono', monospace",
  fontSize: "0.75rem",
  color: BRAND.colors.accent,
  textDecoration: "none",
  border: `1px solid ${BRAND.colors.bgBorder}`,
  padding: "0.35rem 0.85rem",
  borderRadius: "4px",
  letterSpacing: "0.05em",
  transition: "all 0.2s",
};

// Icons
function GithubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

// Terminal component
function Terminal() {
  const { displayed, current, currentType } = useTypewriter(TERMINAL_LINES, 24);

  return (
    <div
      style={{
        background: "#080101",
        border: `1px solid ${BRAND.colors.bgBorder}`,
        borderRadius: "8px",
        overflow: "hidden",
        boxShadow: `0 0 40px ${BRAND.colors.accentGlow}, 0 20px 60px rgba(0,0,0,0.6)`,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: "0.78rem",
        lineHeight: "1.7",
        maxWidth: "640px",
        width: "100%",
      }}
    >
      {/* Terminal title bar */}
      <div
        style={{
          background: "#110404",
          padding: "0.5rem 1rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          borderBottom: `1px solid ${BRAND.colors.bgBorder}`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#FF2233",
            display: "inline-block",
          }}
        />
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#FFB300",
            display: "inline-block",
          }}
        />
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#00FF41",
            display: "inline-block",
          }}
        />
        <span
          style={{
            marginLeft: "0.5rem",
            color: BRAND.colors.textMuted,
            fontSize: "0.8rem",
            letterSpacing: "0.1em",
          }}
        >
          femtoclaw — terminal
        </span>
      </div>
      {/* Output */}
      <div
        style={{
          padding: "1rem 1.2rem",
          minHeight: "14rem",
          maxHeight: "16rem",
          overflowY: "auto",
        }}
      >
        {displayed.map((line, i) => (
          <div key={i} style={{ color: LINE_COLORS[line.type] || "#E8F5E9" }}>
            {(line.type === "prompt" || line.type === "cmd") && (
              <span style={{ color: BRAND.colors.textMuted }}>$ </span>
            )}
            {line.text}
          </div>
        ))}
        {current && (
          <div style={{ color: LINE_COLORS[currentType] || "#E8F5E9" }}>
            {(currentType === "prompt" || currentType === "cmd") && (
              <span style={{ color: BRAND.colors.textMuted }}>$ </span>
            )}
            {current}
            <span
              style={{
                animation: "blink 1s step-end infinite",
                borderLeft: `2px solid ${BRAND.colors.accent}`,
                marginLeft: "1px",
              }}
            >
              &nbsp;
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// Stat pill
function StatCard({ value, label }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "1rem 1.2rem",
        border: `1px solid ${BRAND.colors.bgBorder}`,
        borderRadius: "6px",
        background: BRAND.colors.bgCard,
        flex: "1 1 130px",
        minWidth: 120,
      }}
    >
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: "1.5rem",
          fontWeight: 700,
          color: BRAND.colors.accent,
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: "0.65rem",
          color: BRAND.colors.textMuted,
          marginTop: "0.3rem",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    </div>
  );
}

// Feature card
function FeatureCard({ icon, title, desc, tags, active, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        cursor: "pointer",
        padding: "1.5rem",
        border: `1px solid ${active ? BRAND.colors.accentDim : BRAND.colors.bgBorder}`,
        borderRadius: "8px",
        background: active ? "rgba(0,255,65,0.04)" : BRAND.colors.bgCard,
        transition: "all 0.25s ease",
        boxShadow: active ? `0 0 24px ${BRAND.colors.accentGlow}` : "none",
      }}
    >
      <div style={{ fontSize: "1.6rem", marginBottom: "0.6rem" }}>{icon}</div>
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: "0.9rem",
          fontWeight: 700,
          color: active ? BRAND.colors.accent : BRAND.colors.textPrimary,
          marginBottom: "0.5rem",
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "0.8rem",
          color: BRAND.colors.textMuted,
          lineHeight: 1.7,
          marginBottom: "0.8rem",
        }}
      >
        {desc}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
        {tags.map((t) => (
          <span
            key={t}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: "0.7rem",
              letterSpacing: "0.06em",
              color: BRAND.colors.accentDim,
              border: `1px solid ${BRAND.colors.bgBorder}`,
              padding: "0.15rem 0.5rem",
              borderRadius: "3px",
              textTransform: "uppercase",
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

// Code block
function CodeBlock({ children, label }) {
  const [copied, setCopied] = useState(false);
  return (
    <div
      style={{
        position: "relative",
        background: "#080202",
        border: `1px solid ${BRAND.colors.bgBorder}`,
        borderRadius: "6px",
        overflow: "hidden",
      }}
    >
      {label && (
        <div
          style={{
            padding: "0.35rem 1rem",
            background: BRAND.colors.bgCard,
            borderBottom: `1px solid ${BRAND.colors.bgBorder}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: "0.62rem",
              color: BRAND.colors.textMuted,
              letterSpacing: "0.08em",
            }}
          >
            {label}
          </span>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(children);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Space Mono', monospace",
              fontSize: "0.6rem",
              color: copied ? BRAND.colors.accent : BRAND.colors.textMuted,
              letterSpacing: "0.05em",
            }}
          >
            {copied ? "✓ COPIED" : "COPY"}
          </button>
        </div>
      )}
      <pre
        style={{
          margin: 0,
          padding: "1rem 1.2rem",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.78rem",
          color: BRAND.colors.textCode,
          lineHeight: 1.8,
          overflowX: "auto",
          whiteSpace: "pre",
        }}
      >
        {children}
      </pre>
    </div>
  );
}

// Main App
export default function FemtoClawLanding() {
  const [activeFeature, setActiveFeature] = useState(0);

  return (
    <div
      style={{
        background: BRAND.colors.bg,
        color: BRAND.colors.textPrimary,
        minHeight: "100vh",
        fontFamily: "'IBM Plex Mono', monospace",
        overflowX: "hidden",
        position: "relative",
      }}
    >
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=IBM+Plex+Mono:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { background: ${BRAND.colors.bg}; min-height: 100vh; width: 100%; max-width: 100%; padding: 0; }
        html { scroll-behavior: smooth; }
        @keyframes blink { 50% { opacity: 0; } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes glowPulse { 0%,100% { opacity:0.5; } 50% { opacity:1; } }
        @keyframes scanline { 0% { transform: translateY(-100%); } 100% { transform: translateY(100vh); } }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        .nav-link:hover { color: ${BRAND.colors.accent} !important; }
        .github-btn:hover { background: rgba(255,34,51,0.08) !important; border-color: ${BRAND.colors.accent} !important; }
        a:hover { opacity: 0.85; }
        ::-webkit-scrollbar { width: 4px; } 
        ::-webkit-scrollbar-track { background: ${BRAND.colors.bg}; }
        ::-webkit-scrollbar-thumb { background: ${BRAND.colors.bgBorder}; border-radius: 2px; }
      `}</style>

      {/* Grid texture overlay */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          backgroundImage: `linear-gradient(${BRAND.colors.bgBorder} 1px, transparent 1px), linear-gradient(90deg, ${BRAND.colors.bgBorder} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          opacity: 0.18,
        }}
      />

      {/* Glow blobs */}
      <div
        style={{
          position: "fixed",
          top: "15%",
          left: "10%",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,34,51,0.05) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          top: "50%",
          right: "5%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,107,53,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <Nav />

      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          padding: "6rem 2rem 4rem",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            width: "100%",
            display: "flex",
            flexWrap: "wrap",
            gap: "3rem",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Left */}
          <div
            style={{
              flex: "1 1 380px",
              animation: "fadeUp 0.7s ease forwards",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontFamily: "'Space Mono', monospace",
                fontSize: "0.65rem",
                color: BRAND.colors.accentDim,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                border: `1px solid ${BRAND.colors.bgBorder}`,
                padding: "0.3rem 0.8rem",
                borderRadius: "3px",
                marginBottom: "1.5rem",
                background: "rgba(255,34,51,0.06)",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: BRAND.colors.accent,
                  display: "inline-block",
                  animation: "glowPulse 2s ease infinite",
                }}
              />
              Apache 2.0 · Open Source
            </div>
            <h1
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: "clamp(2.2rem, 5vw, 3.6rem)",
                fontWeight: 700,
                lineHeight: 1.15,
                color: BRAND.colors.textPrimary,
                marginBottom: "1.2rem",
              }}
            >
              <span
                style={{
                  color: BRAND.colors.accent,
                  display: "block",
                  textShadow: `0 0 30px ${BRAND.colors.accent}`,
                }}
              >
                {BRAND.name}
              </span>
              {BRAND.tagline}
            </h1>
            <p
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.88rem",
                color: BRAND.colors.textMuted,
                lineHeight: 1.9,
                maxWidth: 480,
                marginBottom: "2rem",
              }}
            >
              {BRAND.subtitle}
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.75rem",
                marginBottom: "3rem",
              }}
            >
              {/* Primary CTA — link to GitHub */}
              <a
                href={BRAND.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontFamily: "'Space Mono', monospace",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: BRAND.colors.bg,
                  background: BRAND.colors.accent,
                  padding: "0.75rem 1.5rem",
                  borderRadius: "5px",
                  textDecoration: "none",
                  letterSpacing: "0.06em",
                  boxShadow: `0 0 20px rgba(255,34,51,0.4)`,
                }}
              >
                <GithubIcon /> View on GitHub
              </a>
              <a
                href="#quickstart"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontFamily: "'Space Mono', monospace",
                  fontSize: "0.8rem",
                  color: BRAND.colors.textPrimary,
                  border: `1px solid ${BRAND.colors.bgBorder}`,
                  padding: "0.75rem 1.5rem",
                  borderRadius: "5px",
                  textDecoration: "none",
                  letterSpacing: "0.06em",
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                Quick Start →
              </a>
            </div>
            {/* Stats row */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
              {STATS.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </div>
          </div>

          {/* Right — Terminal */}
          <div
            style={{
              flex: "1 1 380px",
              animation: "fadeUp 0.9s ease forwards",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Terminal />
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section
        id="features"
        style={{ position: "relative", zIndex: 1, padding: "5rem 2rem" }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <SectionLabel>GUI Overview</SectionLabel>
          <h2 style={sectionHeading}>6 Tabs. Everything you need.</h2>
          <p style={sectionSubtitle}>
            From flashing firmware to chatting & controlling with your MCU — all inside one
            PyQt6 window.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "1rem",
              marginTop: "2.5rem",
            }}
          >
            {FEATURES.map((f, i) => (
              <FeatureCard
                key={f.title}
                {...f}
                active={activeFeature === i}
                onClick={() => setActiveFeature(i)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── BOARDS ── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "5rem 2rem",
          borderTop: `1px solid ${BRAND.colors.bgBorder}`,
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <SectionLabel>Hardware</SectionLabel>
          <h2 style={sectionHeading}>Supported Boards</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "0.75rem",
              marginTop: "2.5rem",
            }}
          >
            {BOARDS.map((b) => (
              <div
                key={b.name}
                style={{
                  padding: "1.2rem",
                  border: `1px solid ${b.badge.includes("✅") ? BRAND.colors.accentDim : BRAND.colors.bgBorder}`,
                  borderRadius: "7px",
                  background: b.badge.includes("✅")
                    ? "rgba(0,255,65,0.04)"
                    : BRAND.colors.bgCard,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "0.62rem",
                    letterSpacing: "0.1em",
                    color: b.badge.includes("✅")
                      ? BRAND.colors.accent
                      : BRAND.colors.textMuted,
                    marginBottom: "0.4rem",
                  }}
                >
                  {b.badge}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: BRAND.colors.textPrimary,
                    marginBottom: "0.3rem",
                  }}
                >
                  {b.name}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "0.62rem",
                    color: BRAND.colors.textMuted,
                  }}
                >
                  {b.note}
                </div>
                <div
                  style={{
                    marginTop: "0.6rem",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "0.62rem",
                    color: BRAND.colors.cyan,
                    padding: "0.2rem 0.5rem",
                    background: "rgba(0,229,255,0.06)",
                    borderRadius: "3px",
                    display: "inline-block",
                  }}
                >
                  {b.env}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LLM PROVIDERS ── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "5rem 2rem",
          borderTop: `1px solid ${BRAND.colors.bgBorder}`,
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <SectionLabel>AI Backend</SectionLabel>
          <h2 style={sectionHeading}>7 LLM Providers</h2>
          <p style={sectionSubtitle}>
            Switch models without reflashing, push config over UART in seconds.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
              marginTop: "2.5rem",
            }}
          >
            {PROVIDERS.map((p) => (
              <div
                key={p.name}
                style={{
                  padding: "0.9rem 1.4rem",
                  border: `1px solid ${BRAND.colors.bgBorder}`,
                  borderRadius: "6px",
                  background: BRAND.colors.bgCard,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: p.color,
                    display: "inline-block",
                    flexShrink: 0,
                    boxShadow: `0 0 8px ${p.color}`,
                  }}
                />
                <div>
                  <div
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: BRAND.colors.textPrimary,
                    }}
                  >
                    {p.name}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: "0.6rem",
                      color: BRAND.colors.textMuted,
                    }}
                  >
                    {p.note}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── QUICK START ── */}
      <section
        id="quickstart"
        style={{
          position: "relative",
          zIndex: 1,
          padding: "5rem 2rem",
          borderTop: `1px solid ${BRAND.colors.bgBorder}`,
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <SectionLabel>Getting Started</SectionLabel>
          <h2 style={sectionHeading}>Up and running in minutes</h2>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1.2rem",
              marginTop: "2.5rem",
            }}
          >
            <Step num="01" title="Install dependencies">
              <CodeBlock label="bash">
                {`pip install PyQt6 pyserial platformio esptool`}
              </CodeBlock>
            </Step>
            <Step num="02" title="Clone & run">
              <CodeBlock label="bash">
                {`git clone ${BRAND.githubUrl}
cd femtoclaw
python femtoclaw.py`}
              </CodeBlock>
            </Step>
            <Step num="03" title="Flash your board">
              <CodeBlock label="GUI — Flash tab">
                {`# 1. Select your board (ESP32 / ESP32-C3 / Pico W)
# 2. Browse → femtoclaw_mcu.cpp
# 3. Click  Compile  — platformio.ini auto-generated
# 4. Click ⚡ Flash  — esptool handles the rest`}
              </CodeBlock>
            </Step>
            <Step num="04" title="Connect & configure">
              <CodeBlock label="UART Terminal">
                {`femtoclaw> wifi  YourSSID  YourPassword
femtoclaw> connect
femtoclaw> set llm_provider openrouter
femtoclaw> set llm_api_key  sk-or-v1-...
femtoclaw> set llm_model    openai/gpt-4o-mini
femtoclaw> tg token  <TELEGRAM_BOT_TOKEN>
femtoclaw> tg enable
femtoclaw> chat Hello!`}
              </CodeBlock>
            </Step>
          </div>
        </div>
      </section>

      {/* ── VS TABLE ── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "5rem 2rem",
          borderTop: `1px solid ${BRAND.colors.bgBorder}`,
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <SectionLabel>Architecture</SectionLabel>
          <h2 style={sectionHeading}>FemtoClaw vs PicoClaw</h2>
          <div style={{ overflowX: "auto", marginTop: "2.5rem" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontFamily: "'Space Mono', monospace",
                fontSize: "0.72rem",
              }}
            >
              <thead>
                <tr>
                  {["Feature", "PicoClaw (Go)", "FemtoClaw (C++)"].map(
                    (h, i) => (
                      <th
                        key={h}
                        style={{
                          padding: "0.8rem 1rem",
                          textAlign: "left",
                          color:
                            i === 2
                              ? BRAND.colors.accent
                              : BRAND.colors.textMuted,
                          borderBottom: `1px solid ${BRAND.colors.bgBorder}`,
                          letterSpacing: "0.06em",
                          fontWeight: 700,
                          background:
                            i === 2 ? "rgba(0,255,65,0.03)" : "transparent",
                        }}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Memory", "10–20 MB (Go runtime)", "~46 KB RAM (static)"],
                  ["Binary size", "~8 MB", "~1 MB flash"],
                  ["JSON parsing", "encoding/json", "Zero-alloc hand-rolled"],
                  ["Discord", "WebSocket gateway", "REST polling"],
                  ["Config updates", "Full file replace", "Partial merge only"],
                  ["GUI", "N/A", "PyQt6 (5 tabs)"],
                  ["Heap allocs", "Many", "Zero"],
                ].map(([feat, old, neo], ri) => (
                  <tr
                    key={feat}
                    style={{
                      background:
                        ri % 2 === 0
                          ? "transparent"
                          : "rgba(255,255,255,0.015)",
                    }}
                  >
                    <td
                      style={{
                        padding: "0.75rem 1rem",
                        color: BRAND.colors.textMuted,
                        borderBottom: `1px solid ${BRAND.colors.bgBorder}`,
                      }}
                    >
                      {feat}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 1rem",
                        color: "#666",
                        borderBottom: `1px solid ${BRAND.colors.bgBorder}`,
                      }}
                    >
                      {old}
                    </td>
                    <td
                      style={{
                        padding: "0.75rem 1rem",
                        color: BRAND.colors.accent,
                        borderBottom: `1px solid ${BRAND.colors.bgBorder}`,
                        background: "rgba(255,34,51,0.04)",
                      }}
                    >
                      {neo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "5rem 2rem",
          borderTop: `1px solid ${BRAND.colors.bgBorder}`,
        }}
      >
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: "clamp(1.8rem,4vw,2.8rem)",
              fontWeight: 700,
              color: BRAND.colors.accent,
              marginBottom: "1rem",
              textShadow: `0 0 40px ${BRAND.colors.accent}`,
            }}
          >
            AI on your chip.
            <br />
            <span style={{ color: BRAND.colors.textPrimary }}>
              Open source. No OS. No compromise.
            </span>
          </div>
          <p
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.82rem",
              color: BRAND.colors.textMuted,
              marginBottom: "2rem",
              lineHeight: 1.8,
            }}
          >
            Flash it in minutes. Chat & Control from Telegram & Discord.
          </p>
          <a
            href={BRAND.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.6rem",
              fontFamily: "'Space Mono', monospace",
              fontSize: "0.85rem",
              fontWeight: 700,
              color: BRAND.colors.bg,
              background: BRAND.colors.accent,
              padding: "0.9rem 2rem",
              borderRadius: "5px",
              textDecoration: "none",
              letterSpacing: "0.08em",
              boxShadow: `0 0 30px rgba(255,34,51,0.5)`,
            }}
          >
            <GithubIcon /> Star on GitHub
          </a>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          position: "relative",
          zIndex: 1,
          borderTop: `1px solid ${BRAND.colors.bgBorder}`,
          padding: "2rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "1rem",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: "0.9rem",
            color: BRAND.colors.textMuted,
          }}
        >
          {/* Developer credit — update with your name/handle */}
          Built by{" "}
          <a
            href={BRAND.githubUrl}
            style={{ color: BRAND.colors.accentDim, textDecoration: "none" }}
          >
            Al Mahmud Samiul
          </a>{" "}
          · Apache 2.0
        </div>
        <div style={{ display: "flex", gap: "1.5rem" }}>
          {/* Footer links — add or remove as needed */}
          <FooterLink href={BRAND.githubUrl}>GitHub</FooterLink>
          <FooterLink href={`${BRAND.githubUrl}/blob/main/CONFIG.md`}>
            Config Docs
          </FooterLink>
          <FooterLink href={`${BRAND.githubUrl}/blob/main/LICENSE.md`}>
            License
          </FooterLink>
          <FooterLink href={`${BRAND.githubUrl}/issues`}>Issues</FooterLink>
        </div>
      </footer>
    </div>
  );
}

// ── Helpers ──
function SectionLabel({ children }) {
  return (
    <div
      style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: "0.8rem",
        color: BRAND.colors.accentDim,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        marginBottom: "0.6rem",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: 20,
          height: 1,
          background: BRAND.colors.accentDim,
        }}
      />
      {children}
    </div>
  );
}

const sectionHeading = {
  fontFamily: "'Space Mono', monospace",
  fontSize: "clamp(1.4rem, 3vw, 2rem)",
  fontWeight: 700,
  color: BRAND.colors.textPrimary,
  marginBottom: "0.5rem",
};

const sectionSubtitle = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: "0.82rem",
  color: BRAND.colors.textMuted,
  lineHeight: 1.8,
  maxWidth: 560,
};

function Step({ num, title, children }) {
  return (
    <div style={{ display: "flex", gap: "1rem" }}>
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: "0.65rem",
          color: BRAND.colors.textMuted,
          minWidth: "2rem",
          paddingTop: "0.25rem",
        }}
      >
        {num}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: "0.8rem",
            color: BRAND.colors.textPrimary,
            marginBottom: "0.5rem",
          }}
        >
          {title}
        </div>
        {children}
      </div>
    </div>
  );
}

function FooterLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: "0.9rem",
        color: BRAND.colors.textMuted,
        textDecoration: "none",
        letterSpacing: "0.06em",
        transition: "color 0.2s",
      }}
    >
      {children}
    </a>
  );
}
