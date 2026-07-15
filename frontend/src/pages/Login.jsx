// frontend/src/pages/Login.jsx
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const S = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#111827",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Poppins', 'Noto Sans Thai', sans-serif",
    padding: "24px",
    position: "relative",
    overflow: "hidden",
  },

  glow1: {
    position: "fixed", top: "-120px", left: "-120px",
    width: "480px", height: "480px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(79,70,229,0.18) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  glow2: {
    position: "fixed", bottom: "-100px", right: "-80px",
    width: "400px", height: "400px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(251,191,36,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    backgroundColor: "#1f2937",
    border: "1px solid #374151",
    borderRadius: "24px",
    padding: "48px 44px",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)",
    position: "relative",
    zIndex: 1,
  },

  topBar: {
    position: "absolute", top: 0, left: "10%", right: "10%", height: "3px",
    background: "linear-gradient(90deg, #4f46e5, #fbbf24, #4f46e5)",
    borderRadius: "0 0 4px 4px",
  },
  badge: {
    fontSize: "12px", textTransform: "uppercase", letterSpacing: "2.5px",
    color: "#fbbf24", fontWeight: "700", marginBottom: "10px",
    display: "flex", alignItems: "center", gap: "6px",
  },
  title: {
    fontSize: "32px", fontWeight: "800", margin: "0 0 6px",
    background: "linear-gradient(90deg, #f3f4f6 40%, #a1a1aa)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    lineHeight: 1.15,
  },
  subtitle: {
    fontSize: "14px", color: "#6b7280", marginBottom: "36px", lineHeight: 1.6,
  },
  error: {
    backgroundColor: "#450a0a", border: "1px solid #7f1d1d",
    borderRadius: "10px", padding: "12px 14px",
    color: "#fca5a5", fontSize: "13px", marginBottom: "20px",
    display: "flex", alignItems: "center", gap: "8px",
  },
  label: {
    display: "block", fontSize: "12px", fontWeight: "700",
    color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px",
  },
  inputWrap: { position: "relative", marginBottom: "20px" },
  input: {
    width: "100%", backgroundColor: "#111827",
    border: "1px solid #374151", borderRadius: "12px",
    padding: "13px 16px", color: "#f3f4f6", fontSize: "15px",
    outline: "none", boxSizing: "border-box",
    transition: "border-color 0.2s, box-shadow 0.2s",
    fontFamily: "inherit",
  },
  btn: {
    width: "100%", backgroundColor: "#4f46e5",
    color: "#fff", border: "none", borderRadius: "12px",
    padding: "14px", fontSize: "15px", fontWeight: "700",
    cursor: "pointer", marginTop: "8px",
    transition: "background-color 0.2s, transform 0.1s, box-shadow 0.2s",
    fontFamily: "inherit",
    boxShadow: "0 0 24px rgba(79,70,229,0.35)",
  },
  divider: {
    textAlign: "center", margin: "24px 0 0",
    fontSize: "13px", color: "#6b7280",
  },
  link: { color: "#818cf8", fontWeight: "700", textDecoration: "none" },
};

export default function Login() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ── focus glow effect ──
  const onFocus = (e) => {
    e.target.style.borderColor = "#4f46e5";
    e.target.style.boxShadow = "0 0 0 3px rgba(79,70,229,0.2)";
  };
  const onBlur = (e) => {
    e.target.style.borderColor = "#374151";
    e.target.style.boxShadow = "none";
  };

  // ── logic เดิมทุกอย่าง ──────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(`http://${window.location.hostname}:3000/api/auth/login`, {
        id,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userId", res.data.user.id);

      if (res.data.user.role === "admin") {
        navigate("/dashboard/admin");
      } else {
        navigate("/dashboard/user/" + res.data.user.id);
      }
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("ID เกม หรือ รหัสผ่านไม่ถูกต้อง");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      {/* Background glow */}
      <div style={S.glow1} />
      <div style={S.glow2} />

      <div style={S.card}>
        <div style={S.topBar} />

        <div style={S.badge}>
          <span>🏍️</span> VR Motorcycle Assembly
        </div>
        <h1 style={S.title}>เข้าสู่ระบบ</h1>
        <p style={S.subtitle}>
          เข้าสู่ระบบเพื่อดู Dashboard การประกอบมอเตอร์ไซค์
        </p>

        {error && (
          <div style={S.error}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={S.inputWrap}>
            <label style={S.label} htmlFor="userId">ID Game (Student ID)</label>
            <input
              id="userId"
              name="userId"
              type="text"
              style={S.input}
              value={id}
              onChange={(e) => setId(e.target.value)}
              onFocus={onFocus}
              onBlur={onBlur}
              placeholder="65111656"
              autoComplete="username"
            />
          </div>

          <div style={S.inputWrap}>
            <label style={S.label} htmlFor="password">รหัสผ่าน</label>
            <input
              id="password"
              name="password"
              type="password"
              style={S.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={onFocus}
              onBlur={onBlur}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            style={{
              ...S.btn,
              backgroundColor: loading ? "#3730a3" : "#4f46e5",
              opacity: loading ? 0.8 : 1,
            }}
            onMouseEnter={(e) => { if (!loading) { e.target.style.backgroundColor = "#4338ca"; e.target.style.boxShadow = "0 0 32px rgba(79,70,229,0.5)"; }}}
            onMouseLeave={(e) => { e.target.style.backgroundColor = "#4f46e5"; e.target.style.boxShadow = "0 0 24px rgba(79,70,229,0.35)"; }}
            disabled={loading}
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ →"}
          </button>
        </form>

        <p style={S.divider}>
          ยังไม่มีบัญชี?{" "}
          <Link to="/register" style={S.link}>
            สมัครใช้งานที่นี่
          </Link>
        </p>
      </div>
    </div>
  );
}
