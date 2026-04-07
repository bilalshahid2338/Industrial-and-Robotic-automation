import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#0a0e1a",
  bgCard: "#111827",
  bgCardHover: "#1a2235",
  border: "#1e293b",
  borderActive: "#3b82f6",
  text: "#e2e8f0",
  textMuted: "#94a3b8",
  textDim: "#64748b",
  blue: "#3b82f6",
  blueGlow: "#60a5fa",
  green: "#10b981",
  greenGlow: "#34d399",
  orange: "#f59e0b",
  orangeGlow: "#fbbf24",
  red: "#ef4444",
  redGlow: "#f87171",
  purple: "#8b5cf6",
  purpleGlow: "#a78bfa",
  cyan: "#06b6d4",
  cyanGlow: "#22d3ee",
  pink: "#ec4899",
};

const LAYERS = [
  { name: "Application", protocols: ["HTTP", "FTP", "SMTP", "MQTT"], color: COLORS.green, y: 0 },
  { name: "Transport", protocols: ["TCP", "UDP"], color: COLORS.blue, y: 1 },
  { name: "Network", protocols: ["IP (IPv4/IPv6)"], color: COLORS.orange, y: 2 },
  { name: "Data Link", protocols: ["MAC Address", "Ethernet"], color: COLORS.purple, y: 3 },
  { name: "Physical", protocols: ["Wi-Fi", "Cable", "Zigbee"], color: COLORS.pink, y: 4 },
];

// ─── Animated Dots Background ───
function AnimatedBg() {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    if (particles.current.length === 0) {
      for (let i = 0; i < 40; i++) {
        particles.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          r: Math.random() * 1.5 + 0.5,
        });
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.current.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(59,130,246,0.25)";
        ctx.fill();
      });
      // Draw lines between nearby particles
      for (let i = 0; i < particles.current.length; i++) {
        for (let j = i + 1; j < particles.current.length; j++) {
          const dx = particles.current[i].x - particles.current[j].x;
          const dy = particles.current[i].y - particles.current[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles.current[i].x, particles.current[i].y);
            ctx.lineTo(particles.current[j].x, particles.current[j].y);
            ctx.strokeStyle = `rgba(59,130,246,${0.08 * (1 - dist / 120)})`;
            ctx.stroke();
          }
        }
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

// ─── Section 1: Protocol Layers Animation ───
function ProtocolLayers() {
  const [activeLayer, setActiveLayer] = useState(null);
  const [packetY, setPacketY] = useState(-1);
  const [direction, setDirection] = useState("down");
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef(null);

  const startAnimation = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setDirection("down");
    setPacketY(0);
    let step = 0;
    let dir = "down";
    intervalRef.current = setInterval(() => {
      step++;
      if (dir === "down") {
        const nextY = Math.min(step, 4);
        setPacketY(nextY);
        setActiveLayer(nextY);
        if (nextY >= 4) {
          dir = "up";
          setDirection("up");
          step = 0;
        }
      } else {
        const nextY = Math.max(4 - step, 0);
        setPacketY(nextY);
        setActiveLayer(nextY);
        if (nextY <= 0) {
          clearInterval(intervalRef.current);
          setIsAnimating(false);
          setActiveLayer(null);
          setPacketY(-1);
        }
      }
    }, 800);
  }, [isAnimating]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>
          TCP/IP Protocol Stack
        </h3>
        <button
          onClick={startAnimation}
          disabled={isAnimating}
          style={{
            padding: "8px 20px", borderRadius: 8, border: "none", cursor: isAnimating ? "default" : "pointer",
            background: isAnimating ? COLORS.border : `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.purple})`,
            color: "#fff", fontWeight: 700, fontSize: 13, fontFamily: "'JetBrains Mono', monospace",
            opacity: isAnimating ? 0.5 : 1, transition: "all 0.3s",
          }}
        >
          {isAnimating ? "Animating..." : "▶ Send Packet"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        {/* Layers */}
        <div style={{ flex: 1 }}>
          {LAYERS.map((layer, i) => {
            const isActive = activeLayer === i;
            const isPacketHere = packetY === i;
            return (
              <div
                key={layer.name}
                onClick={() => !isAnimating && setActiveLayer(activeLayer === i ? null : i)}
                style={{
                  position: "relative", padding: "14px 18px", marginBottom: 6,
                  borderRadius: 10, cursor: "pointer",
                  background: isActive ? `${layer.color}15` : COLORS.bgCard,
                  border: `2px solid ${isActive ? layer.color : COLORS.border}`,
                  transition: "all 0.4s ease",
                  boxShadow: isActive ? `0 0 20px ${layer.color}30, inset 0 0 20px ${layer.color}08` : "none",
                  transform: isActive ? "scale(1.02)" : "scale(1)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: "50%", background: layer.color,
                      boxShadow: isActive ? `0 0 12px ${layer.color}` : "none",
                      transition: "box-shadow 0.3s",
                    }} />
                    <span style={{ fontWeight: 700, color: isActive ? layer.color : COLORS.text, fontSize: 15, fontFamily: "'JetBrains Mono', monospace" }}>
                      Layer {4 - i}: {layer.name}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {layer.protocols.map((p) => (
                      <span key={p} style={{
                        padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                        background: `${layer.color}20`, color: layer.color, fontFamily: "'JetBrains Mono', monospace",
                        border: `1px solid ${layer.color}40`,
                      }}>{p}</span>
                    ))}
                  </div>
                </div>

                {/* Packet indicator */}
                {isPacketHere && (
                  <div style={{
                    position: "absolute", right: -40, top: "50%", transform: "translateY(-50%)",
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: 6,
                      background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.blue})`,
                      boxShadow: `0 0 16px ${COLORS.cyanGlow}60`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12,
                      animation: "pulse 0.6s ease-in-out infinite alternate",
                    }}>
                      📦
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Direction Arrow */}
        {isAnimating && (
          <div style={{
            width: 40, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{
              fontSize: 28, color: direction === "down" ? COLORS.cyan : COLORS.green,
              animation: `bounce${direction === "down" ? "Down" : "Up"} 0.8s ease-in-out infinite`,
            }}>
              {direction === "down" ? "⬇" : "⬆"}
            </div>
            <span style={{ fontSize: 10, color: COLORS.textMuted, textAlign: "center", fontFamily: "'JetBrains Mono', monospace" }}>
              {direction === "down" ? "Encapsulate" : "Decapsulate"}
            </span>
          </div>
        )}
      </div>

      {/* Layer description */}
      {activeLayer !== null && (
        <div style={{
          marginTop: 14, padding: 14, borderRadius: 10,
          background: `${LAYERS[activeLayer].color}08`,
          border: `1px solid ${LAYERS[activeLayer].color}30`,
        }}>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6, fontFamily: "'JetBrains Mono', monospace" }}>
            {activeLayer === 0 && "📡 The Application Layer is where user-facing protocols live. HTTP fetches web pages, FTP transfers files, SMTP sends emails, and MQTT handles IoT messaging."}
            {activeLayer === 1 && "🔄 The Transport Layer manages HOW data is delivered. TCP guarantees every packet arrives in order (reliable). UDP sends fast without guarantees (real-time)."}
            {activeLayer === 2 && "🌐 The Network Layer handles logical addressing and routing. IP addresses (like 192.168.1.1) identify devices globally and routers forward packets hop-by-hop."}
            {activeLayer === 3 && "🔗 The Data Link Layer uses MAC addresses (like AA:BB:CC:DD:EE:FF) for communication within a local network (LAN). MAC addresses are permanent hardware IDs."}
            {activeLayer === 4 && "⚡ The Physical Layer transmits raw bits over the actual medium — Wi-Fi radio waves, Ethernet cables, or Zigbee for low-power IoT devices."}
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Section 2: TCP Three-Way Handshake Animation ───
function TCPHandshake() {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  const steps = [
    { label: "Ready", desc: "Client wants to connect to Server. Click Play to start the three-way handshake.", arrow: null },
    { label: "SYN →", desc: "Step 1: Client sends SYN (synchronize) — \"I want to establish a connection.\" Includes an initial sequence number (Seq=100).", arrow: "right", color: COLORS.green },
    { label: "← SYN-ACK", desc: "Step 2: Server acknowledges with SYN-ACK — \"I received your request AND I want to connect too.\" (Seq=300, Ack=101)", arrow: "left", color: COLORS.orange },
    { label: "ACK →", desc: "Step 3: Client confirms with ACK — \"Connection established!\" (Ack=301). Both sides are now synchronized.", arrow: "right", color: COLORS.blue },
    { label: "DATA ↔", desc: "✅ Connection established! Data can now flow reliably in both directions. Every packet is acknowledged and retransmitted if lost.", arrow: "both", color: COLORS.cyan },
  ];

  const play = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    setStep(0);
    let s = 0;
    timerRef.current = setInterval(() => {
      s++;
      if (s > 4) { clearInterval(timerRef.current); setIsPlaying(false); return; }
      setStep(s);
    }, 1500);
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setIsPlaying(false);
    setStep(0);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>
          TCP Three-Way Handshake
        </h3>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={play} disabled={isPlaying} style={{
            padding: "8px 20px", borderRadius: 8, border: "none", cursor: isPlaying ? "default" : "pointer",
            background: isPlaying ? COLORS.border : `linear-gradient(135deg, ${COLORS.green}, ${COLORS.cyan})`,
            color: "#fff", fontWeight: 700, fontSize: 13, opacity: isPlaying ? 0.5 : 1,
            fontFamily: "'JetBrains Mono', monospace",
          }}>▶ Play</button>
          <button onClick={reset} style={{
            padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
            background: "transparent", color: COLORS.textMuted, fontWeight: 600, fontSize: 13, cursor: "pointer",
            fontFamily: "'JetBrains Mono', monospace",
          }}>↺ Reset</button>
        </div>
      </div>

      {/* Visualization */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 0, position: "relative", minHeight: 260, padding: "20px 0" }}>
        {/* Client */}
        <div style={{
          width: 130, textAlign: "center", padding: 16, borderRadius: 12,
          background: `linear-gradient(180deg, ${COLORS.bgCard}, ${COLORS.blue}10)`,
          border: `2px solid ${step >= 1 ? COLORS.blue : COLORS.border}`,
          transition: "border-color 0.5s", zIndex: 2,
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>💻</div>
          <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14, fontFamily: "'JetBrains Mono', monospace" }}>Client</div>
          <div style={{ fontSize: 11, color: COLORS.textDim, fontFamily: "'JetBrains Mono', monospace" }}>IoT Device</div>
        </div>

        {/* Middle - arrows area */}
        <div style={{ flex: 1, position: "relative", minHeight: 240, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {/* Step indicators */}
          {[1, 2, 3, 4].map((s) => {
            const st = steps[s];
            const isActive = step >= s;
            const isCurrent = step === s;
            const yPos = (s - 1) * 56;
            return (
              <div key={s} style={{
                position: "absolute", top: yPos, left: 0, right: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                opacity: isActive ? 1 : 0.15, transition: "all 0.6s ease",
                transform: isCurrent ? "scale(1.05)" : "scale(1)",
              }}>
                <div style={{
                  position: "relative", width: "80%", height: 3,
                  background: isActive ? `${st.color}40` : COLORS.border, borderRadius: 2,
                }}>
                  {/* Animated packet */}
                  {isCurrent && (
                    <div style={{
                      position: "absolute", top: -10, width: 24, height: 24, borderRadius: 6,
                      background: st.color, boxShadow: `0 0 20px ${st.color}80`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                      animation: st.arrow === "right" || st.arrow === "both"
                        ? "slideRight 1.2s ease-in-out infinite"
                        : "slideLeft 1.2s ease-in-out infinite",
                    }}>📦</div>
                  )}
                </div>
                <div style={{
                  position: "absolute", top: -18, fontSize: 11, fontWeight: 700,
                  color: isActive ? st.color : COLORS.textDim,
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  {st.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Server */}
        <div style={{
          width: 130, textAlign: "center", padding: 16, borderRadius: 12,
          background: `linear-gradient(180deg, ${COLORS.bgCard}, ${COLORS.green}10)`,
          border: `2px solid ${step >= 2 ? COLORS.green : COLORS.border}`,
          transition: "border-color 0.5s", zIndex: 2,
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🖥️</div>
          <div style={{ fontWeight: 700, color: COLORS.text, fontSize: 14, fontFamily: "'JetBrains Mono', monospace" }}>Server</div>
          <div style={{ fontSize: 11, color: COLORS.textDim, fontFamily: "'JetBrains Mono', monospace" }}>Cloud</div>
        </div>
      </div>

      {/* Description */}
      <div style={{
        padding: 14, borderRadius: 10,
        background: step > 0 ? `${steps[step].color}08` : `${COLORS.border}30`,
        border: `1px solid ${step > 0 ? `${steps[step].color}30` : COLORS.border}`,
        transition: "all 0.4s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <span style={{
            padding: "2px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700,
            background: step > 0 ? `${steps[step].color}20` : `${COLORS.border}`,
            color: step > 0 ? steps[step].color : COLORS.textMuted,
            fontFamily: "'JetBrains Mono', monospace",
          }}>{steps[step].label}</span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6, fontFamily: "'JetBrains Mono', monospace" }}>
          {steps[step].desc}
        </p>
      </div>
    </div>
  );
}

// ─── Section 3: Packet Routing Animation ───
function PacketRouting() {
  const [packetPos, setPacketPos] = useState(-1);
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef(null);

  const nodes = [
    { label: "IoT Sensor", icon: "🌡️", ip: "192.168.1.10", type: "device" },
    { label: "Home Router", icon: "📡", ip: "192.168.1.1", type: "router" },
    { label: "ISP Router", icon: "🏢", ip: "72.14.32.1", type: "router" },
    { label: "Internet Core", icon: "🌐", ip: "Multiple hops", type: "router" },
    { label: "Cloud Router", icon: "☁️", ip: "52.14.88.1", type: "router" },
    { label: "Cloud Server", icon: "🖥️", ip: "52.14.88.201", type: "device" },
  ];

  const animate = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setPacketPos(0);
    let pos = 0;
    timerRef.current = setInterval(() => {
      pos++;
      if (pos >= nodes.length) {
        clearInterval(timerRef.current);
        setIsAnimating(false);
        setTimeout(() => setPacketPos(-1), 1500);
        return;
      }
      setPacketPos(pos);
    }, 1000);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>
          IP Packet Routing
        </h3>
        <button onClick={animate} disabled={isAnimating} style={{
          padding: "8px 20px", borderRadius: 8, border: "none",
          cursor: isAnimating ? "default" : "pointer",
          background: isAnimating ? COLORS.border : `linear-gradient(135deg, ${COLORS.orange}, ${COLORS.red})`,
          color: "#fff", fontWeight: 700, fontSize: 13, opacity: isAnimating ? 0.5 : 1,
          fontFamily: "'JetBrains Mono', monospace",
        }}>▶ Route Packet</button>
      </div>

      {/* Nodes */}
      <div style={{
        display: "flex", alignItems: "center", gap: 0,
        overflowX: "auto", padding: "20px 0",
      }}>
        {nodes.map((node, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div style={{
              textAlign: "center", padding: "12px 10px", borderRadius: 12, minWidth: 90,
              background: packetPos === i ? `${node.type === "router" ? COLORS.orange : COLORS.cyan}15` : COLORS.bgCard,
              border: `2px solid ${packetPos === i ? (node.type === "router" ? COLORS.orange : COLORS.cyan) : COLORS.border}`,
              transition: "all 0.5s ease",
              boxShadow: packetPos === i ? `0 0 24px ${node.type === "router" ? COLORS.orange : COLORS.cyan}30` : "none",
              transform: packetPos === i ? "scale(1.1)" : "scale(1)",
            }}>
              <div style={{ fontSize: 28, marginBottom: 4 }}>{node.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>{node.label}</div>
              <div style={{
                fontSize: 9, color: COLORS.textDim, fontFamily: "'JetBrains Mono', monospace",
                marginTop: 2, padding: "2px 6px", borderRadius: 4,
                background: `${COLORS.border}80`,
              }}>{node.ip}</div>
              {packetPos === i && (
                <div style={{
                  marginTop: 6, fontSize: 14,
                  animation: "pulse 0.5s ease-in-out infinite alternate",
                }}>📦</div>
              )}
            </div>
            {i < nodes.length - 1 && (
              <div style={{
                width: 30, height: 3, margin: "0 2px",
                background: packetPos > i ? COLORS.green : COLORS.border,
                borderRadius: 2, transition: "background 0.5s",
                position: "relative",
              }}>
                {packetPos > i && (
                  <div style={{
                    position: "absolute", top: -4, right: -2, fontSize: 10, color: COLORS.green,
                  }}>✓</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{
        padding: 12, borderRadius: 10, background: `${COLORS.orange}08`,
        border: `1px solid ${COLORS.orange}20`, marginTop: 8,
      }}>
        <p style={{ margin: 0, fontSize: 12, color: COLORS.textMuted, lineHeight: 1.6, fontFamily: "'JetBrains Mono', monospace" }}>
          {packetPos === -1 && "Each router reads the destination IP address in the packet header and forwards it one hop closer to the destination. This is called routing."}
          {packetPos === 0 && "📦 Sensor generates data (e.g., temperature = 35°C) and creates a packet with destination IP: 52.14.88.201"}
          {packetPos === 1 && "📡 Home router checks routing table → packet needs to go to the Internet → forwards to ISP"}
          {packetPos === 2 && "🏢 ISP router examines destination IP → not local → forwards to Internet backbone"}
          {packetPos === 3 && "🌐 Internet core routers use BGP protocol to find optimal path to destination network"}
          {packetPos === 4 && "☁️ Cloud provider's router identifies the packet belongs to its network → routes to correct server"}
          {packetPos === 5 && "✅ Packet arrived! Server decapsulates layers and processes the sensor data on the dashboard"}
        </p>
      </div>
    </div>
  );
}

// ─── Section 4: TCP vs UDP Comparison ───
function TCPvsUDP() {
  const [mode, setMode] = useState("tcp");
  const [packets, setPackets] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);
  const idRef = useRef(0);

  const startDemo = (type) => {
    if (isRunning) return;
    setMode(type);
    setIsRunning(true);
    setPackets([]);
    idRef.current = 0;

    let count = 0;
    intervalRef.current = setInterval(() => {
      count++;
      if (count > 8) {
        clearInterval(intervalRef.current);
        setIsRunning(false);
        return;
      }
      const id = ++idRef.current;
      const lost = type === "udp" && (count === 3 || count === 6);
      setPackets((prev) => [...prev, { id, num: count, lost, status: lost ? "lost" : "delivered", x: 0 }]);
    }, 600);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const delivered = packets.filter((p) => !p.lost).length;
  const lost = packets.filter((p) => p.lost).length;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>
          TCP vs UDP
        </h3>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => startDemo("tcp")} disabled={isRunning} style={{
            padding: "8px 18px", borderRadius: 8, border: "none", cursor: isRunning ? "default" : "pointer",
            background: isRunning ? COLORS.border : `linear-gradient(135deg, ${COLORS.green}, ${COLORS.cyan})`,
            color: "#fff", fontWeight: 700, fontSize: 13, opacity: isRunning ? 0.5 : 1,
            fontFamily: "'JetBrains Mono', monospace",
          }}>▶ TCP Demo</button>
          <button onClick={() => startDemo("udp")} disabled={isRunning} style={{
            padding: "8px 18px", borderRadius: 8, border: "none", cursor: isRunning ? "default" : "pointer",
            background: isRunning ? COLORS.border : `linear-gradient(135deg, ${COLORS.orange}, ${COLORS.red})`,
            color: "#fff", fontWeight: 700, fontSize: 13, opacity: isRunning ? 0.5 : 1,
            fontFamily: "'JetBrains Mono', monospace",
          }}>▶ UDP Demo</button>
        </div>
      </div>

      {/* Packet display */}
      <div style={{
        display: "flex", gap: 4, flexWrap: "wrap", minHeight: 60, padding: 16, borderRadius: 12,
        background: COLORS.bgCard, border: `1px solid ${COLORS.border}`,
      }}>
        {packets.length === 0 && (
          <span style={{ color: COLORS.textDim, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
            Click a demo button to see how packets are delivered...
          </span>
        )}
        {packets.map((p) => (
          <div key={p.id} style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            padding: "8px 10px", borderRadius: 8, minWidth: 52,
            background: p.lost ? `${COLORS.red}15` : `${mode === "tcp" ? COLORS.green : COLORS.orange}15`,
            border: `1px solid ${p.lost ? COLORS.red : mode === "tcp" ? COLORS.green : COLORS.orange}40`,
            animation: "fadeIn 0.4s ease",
          }}>
            <span style={{ fontSize: 16 }}>{p.lost ? "❌" : "📦"}</span>
            <span style={{
              fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace",
              color: p.lost ? COLORS.red : COLORS.text,
            }}>P{p.num}</span>
            <span style={{
              fontSize: 9, fontFamily: "'JetBrains Mono', monospace",
              color: p.lost ? COLORS.red : COLORS.green,
            }}>{p.lost ? "LOST" : "OK"}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      {packets.length > 0 && (
        <div style={{
          display: "flex", gap: 12, marginTop: 12,
        }}>
          <div style={{
            flex: 1, padding: 12, borderRadius: 10,
            background: `${COLORS.green}10`, border: `1px solid ${COLORS.green}30`,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.green, fontFamily: "'JetBrains Mono', monospace" }}>{delivered}</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>Delivered</div>
          </div>
          <div style={{
            flex: 1, padding: 12, borderRadius: 10,
            background: `${COLORS.red}10`, border: `1px solid ${COLORS.red}30`,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.red, fontFamily: "'JetBrains Mono', monospace" }}>{lost}</div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>Lost</div>
          </div>
          <div style={{
            flex: 2, padding: 12, borderRadius: 10,
            background: `${mode === "tcp" ? COLORS.blue : COLORS.orange}10`,
            border: `1px solid ${mode === "tcp" ? COLORS.blue : COLORS.orange}30`,
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: mode === "tcp" ? COLORS.blue : COLORS.orange, marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>
              {mode === "tcp" ? "TCP — Reliable" : "UDP — Fast"}
            </div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.5, fontFamily: "'JetBrains Mono', monospace" }}>
              {mode === "tcp"
                ? "All 8 packets delivered reliably. TCP retransmits any lost packets. Best for: medical IoT, firmware updates, email."
                : "2 packets lost but stream continued without delay. UDP does NOT retransmit. Best for: live video, voice calls, real-time sensors."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Section 5: MAC vs IP Address ───
function AddressDemo() {
  const [showMAC, setShowMAC] = useState(true);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>
          IP vs MAC Address
        </h3>
        <div style={{
          display: "flex", borderRadius: 8, overflow: "hidden",
          border: `1px solid ${COLORS.border}`,
        }}>
          <button onClick={() => setShowMAC(true)} style={{
            padding: "6px 16px", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
            background: showMAC ? COLORS.purple : "transparent", color: showMAC ? "#fff" : COLORS.textMuted,
            fontFamily: "'JetBrains Mono', monospace",
          }}>MAC (Local)</button>
          <button onClick={() => setShowMAC(false)} style={{
            padding: "6px 16px", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
            background: !showMAC ? COLORS.orange : "transparent", color: !showMAC ? "#fff" : COLORS.textMuted,
            fontFamily: "'JetBrains Mono', monospace",
          }}>IP (Global)</button>
        </div>
      </div>

      {/* Network Diagram */}
      <div style={{
        position: "relative", padding: 24, borderRadius: 16,
        background: COLORS.bgCard, border: `1px solid ${COLORS.border}`,
        minHeight: 200,
      }}>
        {/* LAN box */}
        <div style={{
          position: "absolute", left: 12, top: 12, right: "50%", bottom: 12,
          borderRadius: 12, border: `2px dashed ${showMAC ? COLORS.purple : COLORS.border}50`,
          background: showMAC ? `${COLORS.purple}05` : "transparent",
          transition: "all 0.5s",
        }}>
          <span style={{
            position: "absolute", top: -10, left: 16, padding: "2px 10px",
            background: COLORS.bgCard, fontSize: 11, fontWeight: 700,
            color: showMAC ? COLORS.purple : COLORS.textDim,
            fontFamily: "'JetBrains Mono', monospace",
          }}>Local Network (LAN)</span>
        </div>

        {/* WAN box */}
        <div style={{
          position: "absolute", right: 12, top: 12, left: "50%", bottom: 12,
          borderRadius: 12, border: `2px dashed ${!showMAC ? COLORS.orange : COLORS.border}50`,
          background: !showMAC ? `${COLORS.orange}05` : "transparent",
          transition: "all 0.5s",
        }}>
          <span style={{
            position: "absolute", top: -10, right: 16, padding: "2px 10px",
            background: COLORS.bgCard, fontSize: 11, fontWeight: 700,
            color: !showMAC ? COLORS.orange : COLORS.textDim,
            fontFamily: "'JetBrains Mono', monospace",
          }}>Internet (WAN)</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", paddingTop: 30 }}>
          {/* Laptop */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>💻</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>Laptop</div>
            <div style={{
              fontSize: 10, padding: "3px 8px", borderRadius: 6, marginTop: 4,
              background: showMAC ? `${COLORS.purple}20` : `${COLORS.orange}20`,
              color: showMAC ? COLORS.purple : COLORS.orange,
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
              border: `1px solid ${showMAC ? COLORS.purple : COLORS.orange}40`,
              transition: "all 0.4s",
            }}>
              {showMAC ? "MAC: A4:CF:12:8B:3E:01" : "IP: 192.168.1.5"}
            </div>
          </div>

          {/* Arrow 1 */}
          <div style={{ fontSize: 20, color: showMAC ? COLORS.purple : COLORS.textDim, transition: "color 0.4s" }}>→</div>

          {/* Router */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>📡</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>Router</div>
            <div style={{
              fontSize: 10, padding: "3px 8px", borderRadius: 6, marginTop: 4,
              background: `${COLORS.cyan}20`, color: COLORS.cyan,
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
              border: `1px solid ${COLORS.cyan}40`,
            }}>
              Gateway
            </div>
          </div>

          {/* Arrow 2 */}
          <div style={{ fontSize: 20, color: !showMAC ? COLORS.orange : COLORS.textDim, transition: "color 0.4s" }}>→</div>

          {/* Server */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>🖥️</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>Server</div>
            <div style={{
              fontSize: 10, padding: "3px 8px", borderRadius: 6, marginTop: 4,
              background: !showMAC ? `${COLORS.orange}20` : `${COLORS.purple}20`,
              color: !showMAC ? COLORS.orange : COLORS.purple,
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
              border: `1px solid ${!showMAC ? COLORS.orange : COLORS.purple}40`,
              transition: "all 0.4s",
            }}>
              {showMAC ? "MAC: CC:33:44:55:66:77" : "IP: 93.184.216.34"}
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
        <div style={{
          padding: 14, borderRadius: 10,
          background: showMAC ? `${COLORS.purple}10` : COLORS.bgCard,
          border: `1px solid ${showMAC ? COLORS.purple : COLORS.border}40`,
          transition: "all 0.4s",
        }}>
          <div style={{ fontWeight: 700, color: COLORS.purple, fontSize: 14, marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>
            MAC Address
          </div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.7, fontFamily: "'JetBrains Mono', monospace" }}>
            • 48-bit hardware address<br />
            • Permanent (factory set)<br />
            • Format: AA:BB:CC:DD:EE:FF<br />
            • Works within LAN only<br />
            • Like your CNIC number
          </div>
        </div>
        <div style={{
          padding: 14, borderRadius: 10,
          background: !showMAC ? `${COLORS.orange}10` : COLORS.bgCard,
          border: `1px solid ${!showMAC ? COLORS.orange : COLORS.border}40`,
          transition: "all 0.4s",
        }}>
          <div style={{ fontWeight: 700, color: COLORS.orange, fontSize: 14, marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>
            IP Address
          </div>
          <div style={{ fontSize: 11, color: COLORS.textMuted, lineHeight: 1.7, fontFamily: "'JetBrains Mono', monospace" }}>
            • 32-bit (IPv4) or 128-bit (IPv6)<br />
            • Logical (can change)<br />
            • Format: 192.168.1.1<br />
            • Works across Internet<br />
            • Like your house address
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Section 6: HTTP Request-Response ───
function HTTPDemo() {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  const play = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    setStep(1);
    setTimeout(() => setStep(2), 1500);
    setTimeout(() => setStep(3), 3000);
    setTimeout(() => { setStep(0); setIsPlaying(false); }, 5000);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>
          HTTP Request–Response
        </h3>
        <button onClick={play} disabled={isPlaying} style={{
          padding: "8px 20px", borderRadius: 8, border: "none", cursor: isPlaying ? "default" : "pointer",
          background: isPlaying ? COLORS.border : `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.blue})`,
          color: "#fff", fontWeight: 700, fontSize: 13, opacity: isPlaying ? 0.5 : 1,
          fontFamily: "'JetBrains Mono', monospace",
        }}>▶ Send Request</button>
      </div>

      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: 24, borderRadius: 16, background: COLORS.bgCard,
        border: `1px solid ${COLORS.border}`, position: "relative", minHeight: 140,
      }}>
        {/* Browser */}
        <div style={{
          textAlign: "center", zIndex: 2,
          transform: step === 1 ? "scale(1.05)" : "scale(1)", transition: "transform 0.3s",
        }}>
          <div style={{ fontSize: 42 }}>🌐</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>Browser</div>
          <div style={{ fontSize: 10, color: COLORS.textDim, fontFamily: "'JetBrains Mono', monospace" }}>Client</div>
        </div>

        {/* Arrows */}
        <div style={{ flex: 1, position: "relative", height: 80 }}>
          {/* Request arrow */}
          <div style={{
            position: "absolute", top: 8, left: 20, right: 20, height: 30,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: step >= 1 ? 1 : 0.2, transition: "opacity 0.5s",
          }}>
            <div style={{
              width: "100%", height: 2, background: step >= 1 ? COLORS.green : COLORS.border,
              position: "relative",
            }}>
              {step === 1 && (
                <div style={{
                  position: "absolute", top: -12, width: 28, height: 28, borderRadius: 6,
                  background: COLORS.green, boxShadow: `0 0 16px ${COLORS.green}60`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
                  animation: "slideRight 1s ease-in-out infinite",
                }}>📤</div>
              )}
            </div>
            <span style={{
              position: "absolute", top: -14, fontSize: 10, fontWeight: 700,
              color: step >= 1 ? COLORS.green : COLORS.textDim,
              fontFamily: "'JetBrains Mono', monospace",
            }}>GET /index.html →</span>
          </div>

          {/* Response arrow */}
          <div style={{
            position: "absolute", bottom: 8, left: 20, right: 20, height: 30,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: step >= 2 ? 1 : 0.2, transition: "opacity 0.5s",
          }}>
            <div style={{
              width: "100%", height: 2, background: step >= 2 ? COLORS.cyan : COLORS.border,
              position: "relative",
            }}>
              {step === 2 && (
                <div style={{
                  position: "absolute", top: -12, width: 28, height: 28, borderRadius: 6,
                  background: COLORS.cyan, boxShadow: `0 0 16px ${COLORS.cyan}60`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
                  animation: "slideLeft 1s ease-in-out infinite",
                }}>📥</div>
              )}
            </div>
            <span style={{
              position: "absolute", bottom: -14, fontSize: 10, fontWeight: 700,
              color: step >= 2 ? COLORS.cyan : COLORS.textDim,
              fontFamily: "'JetBrains Mono', monospace",
            }}>← 200 OK + HTML content</span>
          </div>
        </div>

        {/* Server */}
        <div style={{
          textAlign: "center", zIndex: 2,
          transform: step === 2 ? "scale(1.05)" : "scale(1)", transition: "transform 0.3s",
        }}>
          <div style={{ fontSize: 42 }}>🖥️</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, fontFamily: "'JetBrains Mono', monospace" }}>Web Server</div>
          <div style={{ fontSize: 10, color: COLORS.textDim, fontFamily: "'JetBrains Mono', monospace" }}>example.com</div>
        </div>
      </div>

      {step === 3 && (
        <div style={{
          marginTop: 12, padding: 14, borderRadius: 10,
          background: `${COLORS.green}10`, border: `1px solid ${COLORS.green}30`,
          animation: "fadeIn 0.5s ease",
        }}>
          <p style={{ margin: 0, fontSize: 12, color: COLORS.green, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            ✅ Page loaded! HTTP is a request-response protocol — the client ALWAYS initiates.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Main App ───
export default function NetworkingAnimation() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    { label: "Protocol Stack", icon: "📚" },
    { label: "HTTP", icon: "🌐" },
    { label: "TCP Handshake", icon: "🤝" },
    { label: "Packet Routing", icon: "📡" },
    { label: "TCP vs UDP", icon: "⚡" },
    { label: "IP vs MAC", icon: "🔖" },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, color: COLORS.text,
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      position: "relative", overflow: "hidden",
    }}>
      <AnimatedBg />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700;800&display=swap');
        @keyframes pulse { from { transform: scale(1); } to { transform: scale(1.15); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideRight { 0% { left: 0; } 100% { left: calc(100% - 28px); } }
        @keyframes slideLeft { 0% { right: 0; left: auto; } 100% { right: calc(100% - 28px); left: auto; } }
        @keyframes bounceDown { 0% { transform: translateY(-4px); } 100% { transform: translateY(4px); } }
        @keyframes bounceUp { 0% { transform: translateY(4px); } 100% { transform: translateY(-4px); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bgCard}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }
      `}</style>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 820, margin: "0 auto", padding: "24px 16px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            display: "inline-block", padding: "4px 14px", borderRadius: 20,
            background: `${COLORS.blue}15`, border: `1px solid ${COLORS.blue}30`,
            fontSize: 11, color: COLORS.blue, fontWeight: 700, marginBottom: 10,
            letterSpacing: 1.5, textTransform: "uppercase",
          }}>
            IoT Systems — ISR 20373 — Lecture 02
          </div>
          <h1 style={{
            margin: 0, fontSize: 28, fontWeight: 800,
            background: `linear-gradient(135deg, ${COLORS.blueGlow}, ${COLORS.cyanGlow}, ${COLORS.greenGlow})`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            lineHeight: 1.3,
          }}>
            Computer Networking<br />Animated Guide
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: COLORS.textMuted, maxWidth: 500, marginInline: "auto" }}>
            Interactive animations of protocols, packets, routers, and addressing concepts for IoT systems
          </p>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: "flex", gap: 4, marginBottom: 20, overflowX: "auto",
          padding: "4px", borderRadius: 12, background: COLORS.bgCard,
          border: `1px solid ${COLORS.border}`,
        }}>
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(i)}
              style={{
                flex: 1, padding: "10px 8px", borderRadius: 8, border: "none",
                cursor: "pointer", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap",
                background: activeTab === i ? `${COLORS.blue}20` : "transparent",
                color: activeTab === i ? COLORS.blueGlow : COLORS.textDim,
                fontFamily: "'JetBrains Mono', monospace",
                transition: "all 0.3s",
                borderBottom: activeTab === i ? `2px solid ${COLORS.blue}` : "2px solid transparent",
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{
          padding: 24, borderRadius: 16,
          background: `${COLORS.bgCard}ee`,
          border: `1px solid ${COLORS.border}`,
          backdropFilter: "blur(12px)",
          animation: "fadeIn 0.4s ease",
        }} key={activeTab}>
          {activeTab === 0 && <ProtocolLayers />}
          {activeTab === 1 && <HTTPDemo />}
          {activeTab === 2 && <TCPHandshake />}
          {activeTab === 3 && <PacketRouting />}
          {activeTab === 4 && <TCPvsUDP />}
          {activeTab === 5 && <AddressDemo />}
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: 20, fontSize: 11, color: COLORS.textDim }}>
          Click the buttons in each section to see the animations in action
        </div>
      </div>
    </div>
  );
}
