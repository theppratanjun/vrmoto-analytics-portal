// frontend/src/pages/Register.jsx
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
    position: "fixed", top: "-120px", right: "-120px",
    width: "480px", height: "480px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(79,70,229,0.16) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  glow2: {
    position: "fixed", bottom: "-100px", left: "-80px",
    width: "400px", height: "400px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(251,191,36,0.10) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    backgroundColor: "#1f2937",
    border: "1px solid #374151",
    borderRadius: "24px",
    padding: "44px 44px",
    width: "100%",
    maxWidth: "440px",
    boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)",
    position: "relative",
    zIndex: 1,
  },
  topBar: {
    position: "absolute", top: 0, left: "10%", right: "10%", height: "3px",
    background: "linear-gradient(90deg, #fbbf24, #4f46e5, #fbbf24)",
    borderRadius: "0 0 4px 4px",
  },
  badge: {
    fontSize: "12px", textTransform: "uppercase", letterSpacing: "2.5px",
    color: "#fbbf24", fontWeight: "700", marginBottom: "10px",
    display: "flex", alignItems: "center", gap: "6px",
  },
  title: {
    fontSize: "30px", fontWeight: "800", margin: "0 0 6px",
    background: "linear-gradient(90deg, #f3f4f6 40%, #a1a1aa)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    lineHeight: 1.15,
  },
  subtitle: {
    fontSize: "13px", color: "#6b7280", marginBottom: "28px", lineHeight: 1.6,
  },
  error: {
    backgroundColor: "#450a0a", border: "1px solid #7f1d1d",
    borderRadius: "10px", padding: "11px 14px",
    color: "#fca5a5", fontSize: "13px", marginBottom: "16px",
    display: "flex", alignItems: "center", gap: "8px",
  },
  success: {
    backgroundColor: "#052e16", border: "1px solid #14532d",
    borderRadius: "10px", padding: "11px 14px",
    color: "#86efac", fontSize: "13px", marginBottom: "16px",
    display: "flex", alignItems: "center", gap: "8px",
  },
  label: {
    display: "block", fontSize: "12px", fontWeight: "700",
    color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "7px",
  },
  inputWrap: { marginBottom: "16px" },
  input: {
    width: "100%", backgroundColor: "#111827",
    border: "1px solid #374151", borderRadius: "12px",
    padding: "12px 16px", color: "#f3f4f6", fontSize: "14px",
    outline: "none", boxSizing: "border-box",
    transition: "border-color 0.2s, box-shadow 0.2s",
    fontFamily: "inherit",
  },
  btn: {
    width: "100%", backgroundColor: "#4f46e5",
    color: "#fff", border: "none", borderRadius: "12px",
    padding: "14px", fontSize: "15px", fontWeight: "700",
    cursor: "pointer", marginTop: "8px",
    transition: "background-color 0.2s, box-shadow 0.2s",
    fontFamily: "inherit",
    boxShadow: "0 0 24px rgba(79,70,229,0.35)",
  },
  divider: {
    textAlign: "center", margin: "20px 0 0",
    fontSize: "13px", color: "#6b7280",
  },
  link: { color: "#818cf8", fontWeight: "700", textDecoration: "none" },
};

export default function Register() {

  const [fullName, setFullName]           = useState("");
  const [id, setId]                       = useState("");
  const [password, setPassword]           = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError]                 = useState("");
  const [success, setSuccess]             = useState("");
  const [loading, setLoading]             = useState(false);
  const navigate = useNavigate();

  const onFocus = (e) => {
    e.target.style.borderColor = "#4f46e5";
    e.target.style.boxShadow = "0 0 0 3px rgba(79,70,229,0.2)";
  };
  const onBlur = (e) => {
    e.target.style.borderColor = "#374151";
    e.target.style.boxShadow = "none";
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName || !id || !password || !confirmPassword) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    if (password !== confirmPassword) {
      setError("รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`http://${window.location.hostname}:3000/api/auth/register`, {
        id,
        full_name: fullName,
        password,
      });

      setSuccess("สมัครใช้งานสำเร็จ! กำลังพาไปหน้าเข้าสู่ระบบ...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      if (err.response?.status === 400) {
        setError(err.response.data.message || "ข้อมูลไม่ถูกต้อง");
      } else {
        setError("เกิดข้อผิดพลาดจากเซิร์ฟเวอร์");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.glow1} />
      <div style={S.glow2} />

      <div style={S.card}>
        <div style={S.topBar} />

        <div style={S.badge}>
          <span>🏍️</span> VR Motorcycle Assembly
        </div>
        <h1 style={S.title}>สมัครใช้งาน</h1>
        <p style={S.subtitle}>
          ลงทะเบียนเพื่อใช้งาน VR Motorcycle Assembly Dashboard
        </p>

        {error   && <div style={S.error}>  <span>⚠️</span> {error}   </div>}
        {success && <div style={S.success}><span>✅</span> {success} </div>}

        <form onSubmit={handleSubmit}>
          <div style={S.inputWrap}>
            <label style={S.label} htmlFor="fullName">ชื่อ–นามสกุล</label>
            <input
              id="fullName" name="fullName" type="text"
              style={S.input} value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="เช่น นายช่าง สุดยอด"
            />
          </div>

          <div style={S.inputWrap}>
            <label style={S.label} htmlFor="gameId">ID Game (Student ID)</label>
            <input
              id="gameId" name="gameId" type="text"
              style={S.input} value={id}
              onChange={(e) => setId(e.target.value)}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="เช่น 65111656"
            />
          </div>

          <div style={S.inputWrap}>
            <label style={S.label} htmlFor="password">รหัสผ่าน</label>
            <input
              id="password" name="password" type="password"
              style={S.input} value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="ตั้งรหัสผ่าน"
              autoComplete="new-password"
            />
          </div>

          <div style={S.inputWrap}>
            <label style={S.label} htmlFor="confirmPassword">ยืนยันรหัสผ่าน</label>
            <input
              id="confirmPassword" name="confirmPassword" type="password"
              style={S.input} value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="พิมพ์รหัสผ่านอีกครั้ง"
              autoComplete="new-password"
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
            {loading ? "กำลังสมัครสมาชิก..." : "สมัครใช้งาน →"}
          </button>
        </form>

        <p style={S.divider}>
          มีบัญชีอยู่แล้ว?{" "}
          <Link to="/login" style={S.link}>
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
