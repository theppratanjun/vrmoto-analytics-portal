// frontend/src/pages/AdminDashboard.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar,
} from "recharts";

const S = {
  page:         { backgroundColor: "#111827", color: "#f3f4f6", minHeight: "100vh", fontFamily: "'Poppins', 'Noto Sans Thai', sans-serif" },
  inner:        { maxWidth: "1200px", margin: "0 auto", padding: "0 24px 60px" },
  header:       { padding: "40px 0 28px", borderBottom: "1px solid #1f2937", marginBottom: "32px" },
  badge:        { fontSize: "13px", textTransform: "uppercase", letterSpacing: "2px", color: "#fbbf24", fontWeight: "700", marginBottom: "6px" },
  title:        { fontSize: "38px", fontWeight: "800", margin: "0 0 10px", background: "linear-gradient(90deg, #f3f4f6, #a1a1aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  statsRow:     { display: "flex", gap: "24px", flexWrap: "wrap", fontSize: "15px", color: "#9ca3af", marginTop: "16px" },
  statChip:     { display: "flex", alignItems: "center", gap: "8px" },
  sectionTitle: { fontSize: "22px", fontWeight: "700", marginBottom: "20px", marginTop: "40px", color: "#f3f4f6", display: "flex", alignItems: "center", gap: "10px" },
  grid3:        { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" },
  grid2:        { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))", gap: "20px" },
  card:         { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "16px", padding: "25px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)" },
  cardLabel:    { fontSize: "12px", textTransform: "uppercase", letterSpacing: "1.5px", color: "#6b7280", fontWeight: "700", marginBottom: "8px" },
  cardNum:      { fontSize: "44px", fontWeight: "800", color: "#f3f4f6", lineHeight: 1.1 },
  cardSub:      { fontSize: "13px", color: "#6b7280", marginTop: "8px" },
  chartCard:    { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "16px", padding: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)" },
  chartLabel:   { fontSize: "12px", fontWeight: "700", color: "#6b7280", letterSpacing: "1.5px", marginBottom: "18px", textTransform: "uppercase" },
  rankCard:     { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "14px", padding: "18px 22px", display: "flex", alignItems: "center", gap: "16px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)" },
  empty:        { textAlign: "center", color: "#6b7280", padding: "40px 0" },
};

const COLORS = ["#fbbf24", "#38bdf8", "#34d399", "#f472b6", "#a78bfa", "#fb923c"];
const TT = {
  contentStyle: { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "10px", color: "#f3f4f6", padding: "10px 14px" },
  labelStyle:   { color: "#fbbf24", fontWeight: "700", marginBottom: "6px" },
};

const formatTime = (sec) => {
  if (!sec || sec <= 0) return "00:00";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h > 0
    ? `${h}ชม. ${String(m).padStart(2, "0")}น.`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const modeLabel = (sceneName) => {
  if (!sceneName) return sceneName;
  return sceneName.toLowerCase().includes("assemble") ? "Assemble" : "Disassemble";
};

const statusColor = (status) =>
  status === "completed" ? { bg: "#065f46", text: "#a7f3d0", label: "✅ สำเร็จ" }
                         : { bg: "#78350f", text: "#fde68a", label: "⏳ กำลังเล่น" };

const rankStyle = (i) => ({
  width: "42px", height: "42px", borderRadius: "50%", flexShrink: 0,
  display: "flex", alignItems: "center", justifyContent: "center",
  fontWeight: "800", fontSize: "17px",
  backgroundColor: i === 0 ? "#fbbf24" : i === 1 ? "#6b7280" : "#92400e",
  color: i === 0 ? "#111827" : "#fff",
  boxShadow: i === 0 ? "0 0 16px rgba(251,191,36,0.35)" : "none",
});

const CirclePct = ({ pct, color = "#38bdf8", size = 44 }) => {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(Number(pct) || 0, 100) / 100) * circ;
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r={r} fill="none" stroke="#374151" strokeWidth="4" />
      <circle cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform="rotate(-90 22 22)" />
      <text x="22" y="27" textAnchor="middle" fontSize="9" fontWeight="700" fill={color}>
        {Math.round(Number(pct) || 0)}%
      </text>
    </svg>
  );
};
const ProgressBar = ({ pct, color = "#38bdf8" }) => (
  <div style={{ width: "100%", height: "6px", backgroundColor: "#374151", borderRadius: "6px", overflow: "hidden" }}>
    <div style={{
      height: "100%", width: `${Math.min(Number(pct) || 0, 100)}%`,
      background: color, borderRadius: "6px", transition: "width 0.4s ease",
    }} />
  </div>
);

export default function AdminDashboard() {
  const [summary, setSummary]   = useState(null);
  const [progress, setProgress] = useState([]);
  const [tab, setTab]           = useState("overview");   // "overview" | "students"
  const [search, setSearch]     = useState("");
  const [expanded, setExpanded] = useState(null);         // userId ที่กำลัง expand
  const [error, setError]       = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const base = `http://${window.location.hostname}:3000`;
    Promise.all([
      axios.get(`${base}/api/dashboard/admin/summary`,        { headers: { Authorization: "Bearer " + token } }),
      axios.get(`${base}/api/dashboard/admin/users-progress`, { headers: { Authorization: "Bearer " + token } }),
    ])
      .then(([resSummary, resProgress]) => {
        setSummary(resSummary.data);
        setProgress(resProgress.data);
      })
      .catch(() => setError("โหลดข้อมูลไม่สำเร็จ"));
  }, []);

  if (!summary && !error) return (
    <Layout>
      <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
        <h2 style={{ color: "#9ca3af" }}>กำลังประมวลผลข้อมูล Admin...</h2>
      </div>
    </Layout>
  );
  if (error) return (
    <Layout>
      <div style={{ ...S.page, padding: "80px", textAlign: "center" }}>
        <h2 style={{ color: "#ef4444" }}>{error}</h2>
      </div>
    </Layout>
  );

  const totalUsers        = summary.totalUsers        ?? summary.total_users        ?? 0;
  const usersWithSessions = summary.usersWithSessions ?? summary.users_with_sessions ?? 0;
  const totalSessions     = summary.totalSessions     ?? summary.total_sessions     ?? 0;
  const notStarted        = totalUsers - usersWithSessions;
  const engageRate        = totalUsers > 0 ? Math.round((usersWithSessions / totalUsers) * 100) : 0;

  const topBikes      = (summary.topBikes || summary.top_bikes || summary.bikeShare || []).slice(0, 3);
  const maxBikeCount  = Math.max(...topBikes.map((b) => Number(b.session_count ?? b.value ?? 0)), 1);
  const sessionsPerDay = (summary.sessionsPerDay || summary.sessions_per_day || []).map((item) => ({
    date: String(item.date || item.day || "").slice(5),
    count: Number(item.session_count ?? item.count ?? 0),
  }));
  const bikePieData  = (summary.bikeShare || summary.topBikes || []).map((b) => ({ name: b.name, value: Number(b.session_count ?? b.value ?? 0) }));
  const avgPlayData  = (summary.avgPlayPerBike || summary.avg_play_per_bike || []).map((b) => ({ name: b.name, avgMin: Math.round(Number(b.avg_play_seconds ?? 0) / 60) }));
  const statusCounts = (summary.sessionStatusCounts || []).map((s) => ({
    name:  s.status === "completed" ? "สำเร็จ" : s.status === "in_progress" ? "กำลังเล่น" : s.status,
    value: Number(s.count ?? 0),
    color: s.status === "completed" ? "#34d399" : s.status === "in_progress" ? "#fbbf24" : "#ef4444",
  }));


  const filteredProgress = progress.filter((u) =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    String(u.id).includes(search)
  );

  const tabBtn = (active) => ({
    padding: "10px 24px", borderRadius: "10px", fontWeight: "700", fontSize: "14px",
    cursor: "pointer", border: "none", transition: "all 0.2s",
    backgroundColor: active ? "#4f46e5" : "#1f2937",
    color:           active ? "#fff"    : "#9ca3af",
    boxShadow:       active ? "0 0 14px rgba(79,70,229,0.4)" : "none",
  });

  return (
    <Layout>
      <div style={S.page}>
        <div style={S.inner}>
          <div style={S.header}>
            <div style={S.badge}>⚙️ ADMIN CONTROL CENTER</div>
            <h1 style={S.title}>System Overview Dashboard</h1>
            <div style={S.statsRow}>
              <div style={S.statChip}><span style={{ color: "#38bdf8" }}>👤</span><span>ผู้ใช้ทั้งหมด <strong style={{ color: "#f3f4f6" }}>{totalUsers}</strong> คน</span></div>
              <div style={S.statChip}><span style={{ color: "#34d399" }}>🎮</span><span>Engagement <strong style={{ color: "#34d399" }}>{engageRate}%</strong></span></div>
              <div style={S.statChip}><span style={{ color: "#fbbf24" }}>📊</span><span>Sessions รวม <strong style={{ color: "#f3f4f6" }}>{totalSessions}</strong></span></div>
            </div>

            {/* Tab switcher */}
            <div style={{ display: "flex", gap: "10px", marginTop: "28px" }}>
              <button style={tabBtn(tab === "overview")}  onClick={() => setTab("overview")}>📊 Overview</button>
              <button style={tabBtn(tab === "students")}  onClick={() => setTab("students")}>👨‍🎓 Student Progress</button>
            </div>
          </div>
          {tab === "overview" && (
            <>
              {/* Summary Cards */}
              <div style={S.grid3}>
                <div style={S.card}>
                  <div style={S.cardLabel}>👥 ผู้ใช้ทั้งหมด</div>
                  <div style={S.cardNum}>{totalUsers}</div>
                  <div style={S.cardSub}>บัญชีที่ลงทะเบียนในระบบ</div>
                </div>
                <div style={S.card}>
                  <div style={S.cardLabel}>🎮 ผู้ใช้ที่เคยเล่น</div>
                  <div style={{ ...S.cardNum, color: "#34d399" }}>{usersWithSessions}</div>
                  <div style={S.cardSub}>ยังไม่เล่น <span style={{ color: "#ef4444", fontWeight: "700" }}>{notStarted}</span> คน</div>
                </div>
                <div style={S.card}>
                  <div style={S.cardLabel}>📋 Sessions ทั้งหมด</div>
                  <div style={{ ...S.cardNum, color: "#38bdf8" }}>{totalSessions}</div>
                  <div style={S.cardSub}>รวมทุกการประกอบรถ</div>
                </div>
              </div>
              <h2 style={S.sectionTitle}><span>🏆</span> Top 3 รุ่นรถยอดนิยม</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {topBikes.length === 0 && <div style={{ ...S.empty, padding: "16px 0" }}>ยังไม่มีข้อมูลการเล่น</div>}
                {topBikes.map((b, i) => {
                  const count = Number(b.session_count ?? b.value ?? 0);
                  return (
                    <div style={S.rankCard} key={i}>
                      <div style={rankStyle(i)}>{i + 1}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: "700", fontSize: "16px", color: "#f3f4f6" }}>{b.name}</div>
                        <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>{count} sessions</div>
                      </div>
                      <div style={{ width: "160px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#6b7280", marginBottom: "5px" }}>
                          <span>Sessions</span><span style={{ color: "#f3f4f6", fontWeight: "700" }}>{count}</span>
                        </div>
                        <ProgressBar pct={(count / maxBikeCount) * 100}
                          color={i === 0 ? "#fbbf24" : i === 1 ? "#6b7280" : "#92400e"} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <h2 style={S.sectionTitle}><span>📈</span> กราฟสถิติ</h2>
              <div style={S.grid2}>
                <div style={S.chartCard}>
                  <div style={S.chartLabel}>Sessions ต่อวัน</div>
                  {sessionsPerDay.length === 0 ? <div style={S.empty}>ยังไม่มีข้อมูล</div> : (
                    <ResponsiveContainer width="100%" height={240}>
                      <LineChart data={sessionsPerDay}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                        <XAxis dataKey="date" stroke="#9ca3af" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                        <YAxis allowDecimals={false} stroke="#9ca3af" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                        <Tooltip {...TT} formatter={(v) => [v, "Sessions"]} />
                        <Line type="monotone" dataKey="count" stroke="#38bdf8" strokeWidth={2.5}
                          dot={{ r: 4, fill: "#38bdf8", stroke: "#111827", strokeWidth: 2 }}
                          activeDot={{ r: 7, stroke: "#38bdf8", strokeWidth: 2, fill: "#111827" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div style={S.chartCard}>
                  <div style={S.chartLabel}>สัดส่วนรุ่นรถที่ถูกเลือก</div>
                  {bikePieData.length === 0 ? <div style={S.empty}>ยังไม่มีข้อมูล</div> : (
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie data={bikePieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                          outerRadius={85}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          labelLine={{ stroke: "#4b5563" }}>
                          {bikePieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip {...TT} />
                        <Legend wrapperStyle={{ fontSize: "13px", color: "#9ca3af" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
              <div style={{ ...S.grid2, marginTop: "20px" }}>
                <div style={S.chartCard}>
                  <div style={S.chartLabel}>เวลาเล่นเฉลี่ย (นาที) ต่อรุ่นรถ</div>
                  {avgPlayData.length === 0 ? <div style={S.empty}>ยังไม่มีข้อมูล</div> : (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={avgPlayData} barSize={32}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                        <XAxis dataKey="name" stroke="#9ca3af" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                        <YAxis stroke="#9ca3af" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                        <Tooltip {...TT} formatter={(v) => [`${v} นาที`, "เวลาเฉลี่ย"]} />
                        <Bar dataKey="avgMin" fill="#fbbf24" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div style={S.chartCard}>
                  <div style={S.chartLabel}>สถานะ Sessions</div>
                  {statusCounts.length === 0 ? <div style={S.empty}>ยังไม่มีข้อมูล</div> : (
                    <>
                      <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                          <Pie data={statusCounts} dataKey="value" nameKey="name"
                            cx="50%" cy="50%" innerRadius={48} outerRadius={78}>
                            {statusCounts.map((s, i) => <Cell key={i} fill={s.color} />)}
                          </Pie>
                          <Tooltip {...TT} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div style={{ display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap", marginTop: "14px" }}>
                        {statusCounts.map((s, i) => (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "13px", color: "#9ca3af" }}>
                            <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: s.color, display: "inline-block" }} />
                            {s.name}: <strong style={{ color: "#f3f4f6" }}>{s.value}</strong>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {tab === "students" && (
            <>
              {/* Toolbar */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
                <div style={{ fontSize: "14px", color: "#9ca3af" }}>
                  นักเรียนทั้งหมด <strong style={{ color: "#f3f4f6" }}>{progress.length}</strong> คน
                  {" · "}เล่นแล้ว <strong style={{ color: "#34d399" }}>{progress.filter(u => u.sessionCount > 0).length}</strong> คน
                  {" · "}ยังไม่เล่น <strong style={{ color: "#ef4444" }}>{progress.filter(u => u.sessionCount === 0).length}</strong> คน
                </div>
                <input
                  style={{
                    backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "10px",
                    padding: "9px 14px", color: "#f3f4f6", fontSize: "14px", outline: "none", width: "220px",
                  }}
                  placeholder="🔍 ค้นหาชื่อ / ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {filteredProgress.length === 0 && (
                  <div style={{ ...S.empty, padding: "48px" }}>ไม่พบข้อมูล</div>
                )}

                {filteredProgress.map((user) => {
                  const isOpen = expanded === user.id;
                  const hasPlayed = user.sessionCount > 0;
                  const overallPct = hasPlayed
                    ? Math.round(user.sessions.reduce((s, r) => s + Number(r.percent_complete || 0), 0) / user.sessions.length)
                    : 0;

                  return (
                    <div key={user.id} style={{
                      backgroundColor: "#1f2937", border: `1px solid ${isOpen ? "#4f46e5" : "#374151"}`,
                      borderRadius: "16px", overflow: "hidden",
                      boxShadow: isOpen ? "0 0 0 1px #4f46e5" : "0 4px 6px -1px rgba(0,0,0,0.3)",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}>

                      <div
                        onClick={() => setExpanded(isOpen ? null : user.id)}
                        style={{ padding: "18px 22px", cursor: "pointer", display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}
                      >
                        {/* Avatar */}
                        <div style={{
                          width: "44px", height: "44px", borderRadius: "50%", flexShrink: 0,
                          backgroundColor: hasPlayed ? "#1e3a5f" : "#1f2937",
                          border: `2px solid ${hasPlayed ? "#38bdf8" : "#374151"}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "18px", fontWeight: "800", color: hasPlayed ? "#38bdf8" : "#4b5563",
                        }}>
                          {user.full_name?.charAt(0)?.toUpperCase() || "?"}
                        </div>

                        <div style={{ flex: 1, minWidth: "140px" }}>
                          <div style={{ fontWeight: "700", fontSize: "15px", color: "#f3f4f6" }}>{user.full_name}</div>
                          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>ID: {user.id}</div>
                        </div>

                        <CirclePct pct={overallPct} color={overallPct >= 100 ? "#34d399" : "#38bdf8"} size={50} />
                        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", fontSize: "13px" }}>
                          <div style={{ textAlign: "center" }}>
                            <div style={{ color: "#6b7280", fontSize: "11px", marginBottom: "3px" }}>เวลารวม</div>
                            <div style={{ color: "#fbbf24", fontWeight: "700" }}>{formatTime(user.totalPlaySeconds)}</div>
                          </div>
                          <div style={{ textAlign: "center" }}>
                            <div style={{ color: "#6b7280", fontSize: "11px", marginBottom: "3px" }}>คะแนนรวม</div>
                            <div style={{ color: "#fbbf24", fontWeight: "700" }}>{Number(user.totalScore).toLocaleString()}</div>
                          </div>
                          <div style={{ textAlign: "center" }}>
                            <div style={{ color: "#6b7280", fontSize: "11px", marginBottom: "3px" }}>สำเร็จ</div>
                            <div style={{ color: "#34d399", fontWeight: "700" }}>
                              {user.completedCount}<span style={{ color: "#6b7280" }}>/{user.sessionCount}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{
                          padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700", flexShrink: 0,
                          backgroundColor: !hasPlayed ? "#1f2937" : user.completedCount === user.sessionCount && hasPlayed ? "#065f46" : "#78350f",
                          color:           !hasPlayed ? "#4b5563"  : user.completedCount === user.sessionCount && hasPlayed ? "#a7f3d0" : "#fde68a",
                          border: !hasPlayed ? "1px solid #374151" : "none",
                        }}>
                          {!hasPlayed ? "ยังไม่เริ่ม" : user.completedCount === user.sessionCount ? "✅ สำเร็จทั้งหมด" : "⏳ กำลังเรียน"}
                        </div>
                        {hasPlayed && (
                          <span style={{ color: "#6b7280", fontSize: "18px", flexShrink: 0, transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
                            ▼
                          </span>
                        )}
                      </div>
                      {isOpen && user.sessions.length > 0 && (
                        <div style={{ borderTop: "1px solid #374151", padding: "0 22px 22px" }}>
                          <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", marginTop: "16px" }}>
                              <thead>
                                <tr>
                                  {["รุ่นรถ", "โหมด", "ความคืบหน้า", "สถานะ", "เวลาที่ใช้", "คะแนน", "เล่นล่าสุด"].map((h) => (
                                    <th key={h} style={{
                                      textAlign: "left", padding: "8px 12px",
                                      fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px",
                                      color: "#6b7280", fontWeight: "700", borderBottom: "1px solid #374151",
                                    }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {user.sessions.map((s, i) => {
                                  const sc = statusColor(s.status);
                                  const pct = Number(s.percent_complete || 0);
                                  const date = s.last_played_at
                                    ? new Date(s.last_played_at).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
                                    : "-";
                                  return (
                                    <tr key={i}
                                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#111827"}
                                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937", color: "#f3f4f6", fontWeight: "600" }}>
                                        {s.bike_name}
                                      </td>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937" }}>
                                        <span style={{
                                          padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700",
                                          backgroundColor: s.scene_name?.toLowerCase().includes("assemble") ? "#1e3a5f" : "#2d1657",
                                          color:           s.scene_name?.toLowerCase().includes("assemble") ? "#60a5fa" : "#c4b5fd",
                                        }}>
                                          {modeLabel(s.scene_name)}
                                        </span>
                                      </td>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937", minWidth: "140px" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                          <ProgressBar pct={pct} color={pct >= 100 ? "#34d399" : "#38bdf8"} />
                                          <span style={{ color: pct >= 100 ? "#34d399" : "#38bdf8", fontWeight: "700", fontSize: "13px", whiteSpace: "nowrap" }}>
                                            {pct.toFixed(1)}%
                                          </span>
                                        </div>
                                      </td>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937" }}>
                                        <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", backgroundColor: sc.bg, color: sc.text }}>
                                          {sc.label}
                                        </span>
                                      </td>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937", color: "#fbbf24", fontWeight: "700", whiteSpace: "nowrap" }}>
                                        {formatTime(s.total_play_seconds)}
                                      </td>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937", color: "#fbbf24", fontWeight: "700" }}>
                                        {Number(s.score || 0).toLocaleString()}
                                      </td>
                                      <td style={{ padding: "12px", borderBottom: "1px solid #1f2937", color: "#6b7280", fontSize: "12px", whiteSpace: "nowrap" }}>
                                        {date}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>
      </div>
    </Layout>
  );
}
