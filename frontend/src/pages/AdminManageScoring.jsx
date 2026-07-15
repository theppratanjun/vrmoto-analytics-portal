// frontend/src/pages/AdminManageScoring.jsx
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Layout from "../components/Layout";

const S = {
  page:     { backgroundColor: "#111827", color: "#f3f4f6", minHeight: "100vh", fontFamily: "'Poppins', 'Noto Sans Thai', sans-serif" },
  inner:    { maxWidth: "1200px", margin: "0 auto", padding: "0 24px 60px" },
  header:   { padding: "40px 0 28px", borderBottom: "1px solid #1f2937", marginBottom: "40px" },
  badge:    { fontSize: "13px", textTransform: "uppercase", letterSpacing: "2px", color: "#fbbf24", fontWeight: "700", marginBottom: "6px" },
  title:    { fontSize: "38px", fontWeight: "800", margin: "0 0 10px", background: "linear-gradient(90deg, #f3f4f6, #a1a1aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  subtitle: { fontSize: "14px", color: "#9ca3af", margin: "0" },
  card:     { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)" },
  bikeGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "18px", marginTop: "20px" },
  bikeCard: { backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "14px", overflow: "hidden", transition: "border-color 0.2s, box-shadow 0.2s" },
  bikeImg:  { width: "100%", height: "140px", objectFit: "cover", backgroundColor: "#374151" },
  imgPlaceholder: { width: "100%", height: "140px", backgroundColor: "#1f2937", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "44px" },
  bikeBody: { padding: "18px" },
  bikeName: { fontSize: "15px", fontWeight: "700", color: "#f3f4f6", marginBottom: "6px" },
  bikeActions: { display: "flex", gap: "8px", marginTop: "14px" },
  idBadge:  { display: "inline-block", backgroundColor: "#1a2035", color: "#818cf8", padding: "2px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: "700", marginBottom: "4px" },
  // Status badges
  badgeCustom:  { display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "#052e16", color: "#4ade80", border: "1px solid #15803d", padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" },
  badgeGlobal:  { display: "inline-flex", alignItems: "center", gap: "5px", backgroundColor: "#1c1917", color: "#78716c", border: "1px solid #44403c", padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" },
  // Buttons
  btnPrimary:   { backgroundColor: "#4f46e5", color: "#fff", border: "none", padding: "9px 16px", borderRadius: "9px", fontSize: "13px", fontWeight: "700", cursor: "pointer", flex: 1, transition: "background 0.2s" },
  btnSecondary: { backgroundColor: "#374151", color: "#d1d5db", border: "none", padding: "9px 14px", borderRadius: "9px", fontSize: "13px", fontWeight: "600", cursor: "pointer", transition: "background 0.2s" },
  btnDanger:    { backgroundColor: "#7f1d1d", color: "#fca5a5", border: "none", padding: "9px 14px", borderRadius: "9px", fontSize: "13px", fontWeight: "600", cursor: "pointer" },
  btnGlobal:    { backgroundColor: "#1e3a5f", color: "#93c5fd", border: "1px solid #1e40af", padding: "10px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: "700", cursor: "pointer" },
  // Modal
  overlay:    { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "16px" },
  modalBox:   { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "20px", padding: "32px", width: "640px", maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 60px rgba(0,0,0,0.6)" },
  modalTitle: { fontSize: "20px", fontWeight: "800", color: "#f3f4f6", marginBottom: "8px" },
  // Form
  sectionBox:   { backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "12px", padding: "20px", marginBottom: "16px" },
  sectionTitle: { fontSize: "13px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1.5px", color: "#fbbf24", marginBottom: "16px" },
  twoCol:       { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  threeCol:     { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" },
  label:    { display: "block", fontSize: "11px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" },
  input:    { width: "100%", backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", padding: "9px 12px", color: "#f3f4f6", fontSize: "14px", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" },
  inputErr: { borderColor: "#ef4444" },
  formGroup: { marginBottom: "0" },
  modalActions: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "24px" },
};

const DEFAULT_FORM = {
  small_dis_tier1_time: "1.0",  small_dis_tier2_time: "2.0",
  small_asm_tier1_time: "1.0",  small_asm_tier2_time: "2.0",
  small_score_tier1: "30",      small_score_tier2: "20",     small_score_tier3: "10",
  large_dis_tier1_time: "1.0",  large_dis_tier2_time: "2.0",
  large_asm_tier1_time: "2.0",  large_asm_tier2_time: "3.0",
  large_score_tier1: "300",     large_score_tier2: "200",    large_score_tier3: "100",
  ray_penalty_multiplier: "0.5",
};

function rowToForm(row) {
  if (!row) return DEFAULT_FORM;
  return {
    small_dis_tier1_time:    String(row.small_dis_tier1_time  ?? "1.0"),
    small_dis_tier2_time:    String(row.small_dis_tier2_time  ?? "2.0"),
    small_asm_tier1_time:    String(row.small_asm_tier1_time  ?? "1.0"),
    small_asm_tier2_time:    String(row.small_asm_tier2_time  ?? "2.0"),
    small_score_tier1:       String(row.small_score_tier1     ?? "30"),
    small_score_tier2:       String(row.small_score_tier2     ?? "20"),
    small_score_tier3:       String(row.small_score_tier3     ?? "10"),
    large_dis_tier1_time:    String(row.large_dis_tier1_time  ?? "1.0"),
    large_dis_tier2_time:    String(row.large_dis_tier2_time  ?? "2.0"),
    large_asm_tier1_time:    String(row.large_asm_tier1_time  ?? "2.0"),
    large_asm_tier2_time:    String(row.large_asm_tier2_time  ?? "3.0"),
    large_score_tier1:       String(row.large_score_tier1     ?? "300"),
    large_score_tier2:       String(row.large_score_tier2     ?? "200"),
    large_score_tier3:       String(row.large_score_tier3     ?? "100"),
    ray_penalty_multiplier:  String(row.ray_penalty_multiplier ?? "0.5"),
  };
}

function validateForm(f) {
  const errors = {};
  const n = (key) => parseFloat(f[key]);
  const i = (key) => parseInt(f[key], 10);

  if (n("small_dis_tier1_time") >= n("small_dis_tier2_time"))
    errors["small_dis"] = "Tier1 ต้องน้อยกว่า Tier2";
  if (n("small_asm_tier1_time") >= n("small_asm_tier2_time"))
    errors["small_asm"] = "Tier1 ต้องน้อยกว่า Tier2";
  if (n("large_dis_tier1_time") >= n("large_dis_tier2_time"))
    errors["large_dis"] = "Tier1 ต้องน้อยกว่า Tier2";
  if (n("large_asm_tier1_time") >= n("large_asm_tier2_time"))
    errors["large_asm"] = "Tier1 ต้องน้อยกว่า Tier2";
  if (!(i("small_score_tier1") > i("small_score_tier2") && i("small_score_tier2") > i("small_score_tier3")))
    errors["small_score"] = "คะแนนต้องเรียง Tier1 > Tier2 > Tier3";
  if (!(i("large_score_tier1") > i("large_score_tier2") && i("large_score_tier2") > i("large_score_tier3")))
    errors["large_score"] = "คะแนนต้องเรียง Tier1 > Tier2 > Tier3";
  if (n("ray_penalty_multiplier") < 0 || n("ray_penalty_multiplier") > 1)
    errors["ray"] = "ต้องอยู่ระหว่าง 0.00 ถึง 1.00";

  return errors;
}

const BASE = () => `http://${window.location.hostname}:3000`;
const authHeader = () => ({ Authorization: "Bearer " + localStorage.getItem("token") });

function fmtDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return `${d.getDate().toString().padStart(2,"0")}/${(d.getMonth()+1).toString().padStart(2,"0")}/${d.getFullYear()} ${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}`;
}

export default function AdminManageScoring() {
  const [bikes, setBikes]           = useState([]);
  const [globalConfig, setGlobal]   = useState(null);
  const [loading, setLoading]       = useState(true);
  const [editTarget, setEditTarget] = useState(null); // { type: "global" } | { type: "bike", bike: {...} }

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${BASE()}/api/admin/scoring/bikes`,  { headers: authHeader() }),
      axios.get(`${BASE()}/api/admin/scoring/global`, { headers: authHeader() }),
    ])
      .then(([resBikes, resGlobal]) => {
        setBikes(resBikes.data);
        setGlobal(resGlobal.data);
      })
      .catch((err) => console.error("Load error:", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleResetBike = (bike) => {
    if (!window.confirm(`ต้องการ Reset config ของ "${bike.name}" กลับเป็น Global Default ไหม?`)) return;
    axios
      .delete(`${BASE()}/api/admin/scoring/${bike.id}`, { headers: authHeader() })
      .then(() => loadAll())
      .catch((err) => alert("Reset ไม่สำเร็จ: " + (err.response?.data?.message || err.message)));
  };

  return (
    <Layout>
      <div style={S.page}>
        <div style={S.inner}>

          {/* Header */}
          <div style={S.header}>
            <div style={S.badge}>⚙️ ADMIN — ระบบคะแนน</div>
            <h1 style={S.title}>Scoring Configuration</h1>
            <p style={S.subtitle}>ตั้งค่าเกณฑ์คะแนนและเวลาสำหรับแต่ละรุ่นรถ — แว่น VR จะดึงค่านี้ไปใช้ทันที</p>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#6b7280" }}>
              <div style={{ fontSize: "36px", marginBottom: "12px" }}>⏳</div>
              กำลังโหลดข้อมูล...
            </div>
          ) : (
            <>
              <div style={{ marginBottom: "32px" }}>
                <div style={{ fontSize: "12px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "12px" }}>
                  🌍 Global Default (ใช้กับรถที่ยังไม่มีค่าของตัวเอง)
                </div>
                <div style={{ ...S.card, borderColor: "#1e40af", background: "linear-gradient(135deg, #1e2d4a 0%, #1f2937 100%)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                    <div>
                      <div style={{ fontSize: "16px", fontWeight: "700", color: "#93c5fd", marginBottom: "4px" }}>
                        🌍 Global Default Config
                      </div>
                      <div style={{ fontSize: "12px", color: "#6b7280" }}>
                        {globalConfig?.source === "hardcoded_default"
                          ? "⚠️ ยังไม่ได้ตั้งค่า (ใช้ค่าเริ่มต้น hardcode)"
                          : `v${globalConfig?.version} · แก้ไขล่าสุด: ${fmtDate(globalConfig?.updated_at)}${globalConfig?.updated_by_name ? ` โดย ${globalConfig.updated_by_name}` : ""}`}
                      </div>
                    </div>
                    <button
                      style={S.btnGlobal}
                      onMouseEnter={e => e.target.style.backgroundColor="#1e3a8a"}
                      onMouseLeave={e => e.target.style.backgroundColor="#1e3a5f"}
                      onClick={() => setEditTarget({ type: "global" })}
                    >
                      ✏️ แก้ไข Global Default
                    </button>
                  </div>

                  {globalConfig && globalConfig.source !== "hardcoded_default" && (
                    <div style={{ marginTop: "16px", display: "flex", gap: "24px", flexWrap: "wrap", fontSize: "12px", color: "#9ca3af" }}>
                      <span>🔩 Small: {globalConfig.small_dis_tier1_time}s/{globalConfig.small_dis_tier2_time}s → {globalConfig.small_score_tier1}/{globalConfig.small_score_tier2}/{globalConfig.small_score_tier3}pts</span>
                      <span>🔧 Large: {globalConfig.large_dis_tier1_time}s/{globalConfig.large_dis_tier2_time}s → {globalConfig.large_score_tier1}/{globalConfig.large_score_tier2}/{globalConfig.large_score_tier3}pts</span>
                      <span>⚡ Ray Penalty: ×{globalConfig.ray_penalty_multiplier}</span>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ fontSize: "12px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "12px" }}>
                🏍️ Per-Bike Config ({bikes.length} รุ่น)
              </div>
              <div style={S.card}>
                <div style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "4px" }}>
                  รุ่นที่แสดง <strong style={{ color: "#4ade80" }}>สีเขียว</strong> = มีค่าของตัวเอง /
                  <strong style={{ color: "#78716c" }}> สีเทา</strong> = ใช้ Global Default
                </div>
                <div style={S.bikeGrid}>
                  {bikes.length === 0 && (
                    <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "48px 0", color: "#6b7280" }}>
                      <div style={{ fontSize: "36px", marginBottom: "12px" }}>🏍️</div>
                      ยังไม่มีรุ่นรถในระบบ — เพิ่มรุ่นรถก่อนที่หน้า Bike Management
                    </div>
                  )}
                  {bikes.map((bike) => (
                    <BikeCard
                      key={bike.id}
                      bike={bike}
                      onEdit={() => setEditTarget({ type: "bike", bike })}
                      onReset={() => handleResetBike(bike)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {editTarget && (
        <ScoringModal
          target={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={() => { setEditTarget(null); loadAll(); }}
        />
      )}
    </Layout>
  );
}

function BikeCard({ bike, onEdit, onReset }) {
  return (
    <div
      style={S.bikeCard}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "#4f46e5"; e.currentTarget.style.boxShadow = "0 0 0 1px #4f46e5"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "#374151"; e.currentTarget.style.boxShadow = "none"; }}
    >
      {bike.thumbnail_url
        ? <img src={bike.thumbnail_url} alt={bike.name} style={S.bikeImg} onError={e => { e.target.style.display="none"; e.target.nextSibling.style.display="flex"; }} />
        : null
      }
      <div style={{ ...S.imgPlaceholder, display: bike.thumbnail_url ? "none" : "flex" }}>🏍️</div>

      <div style={S.bikeBody}>
        <div style={S.idBadge}>ID #{bike.id}</div>
        <div style={S.bikeName}>{bike.name}</div>

        <div style={{ marginBottom: "8px" }}>
          {bike.has_custom_config
            ? <span style={S.badgeCustom}>✅ Custom Config v{bike.version}</span>
            : <span style={S.badgeGlobal}>🌍 Using Global Default</span>
          }
        </div>

        <div style={{ fontSize: "11px", color: "#4b5563", marginBottom: "12px" }}>
          {bike.has_custom_config && bike.updated_at
            ? `แก้ไข: ${fmtDate(bike.updated_at)}${bike.updated_by_name ? ` (${bike.updated_by_name})` : ""}`
            : "ยังไม่มีค่าของรุ่นนี้"}
        </div>

        <div style={S.bikeActions}>
          <button style={S.btnPrimary} onClick={onEdit}
            onMouseEnter={e => e.target.style.backgroundColor="#4338ca"}
            onMouseLeave={e => e.target.style.backgroundColor="#4f46e5"}>
            ✏️ {bike.has_custom_config ? "แก้ไข" : "ตั้งค่า"}
          </button>
          {bike.has_custom_config && (
            <button style={S.btnDanger} onClick={onReset} title="Reset กลับเป็น Global Default">
              🔄
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ScoringModal({ target, onClose, onSaved }) {
  const isGlobal = target.type === "global";
  const bike     = target.bike;

  const [form, setForm]       = useState(DEFAULT_FORM);
  const [errors, setErrors]   = useState({});
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [apiError, setApiError] = useState("");
  const [sourceInfo, setSourceInfo] = useState("");

  useEffect(() => {
    const url = isGlobal
      ? `${BASE()}/api/admin/scoring/global`
      : `${BASE()}/api/admin/scoring/${bike.id}`;

    axios.get(url, { headers: authHeader() })
      .then(res => {
        setForm(rowToForm(res.data));
        const src = res.data.source;
        if (src === "global_default") setSourceInfo("⚠️ ค่าด้านล่างคือ Global Default — กด Save เพื่อสร้าง config ของรุ่นนี้เอง");
        else if (src === "hardcoded_default") setSourceInfo("⚠️ ยังไม่มีการตั้งค่าในระบบ — แสดงค่าเริ่มต้น กด Save เพื่อบันทึก");
        else setSourceInfo("");
      })
      .catch(() => setForm(DEFAULT_FORM))
      .finally(() => setLoadingData(false));
  }, [isGlobal, bike]);

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => { const n = {...prev}; delete n[key]; return n; });
  };

  const handleSave = async () => {
    const newErrors = validateForm(form);
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setSaving(true);
    setApiError("");
    const url = isGlobal
      ? `${BASE()}/api/admin/scoring/global`
      : `${BASE()}/api/admin/scoring/${bike.id}`;

    try {
      await axios.put(url, form, { headers: authHeader() });
      onSaved();
    } catch (err) {
      const msg = err.response?.data?.errors?.join(", ") || err.response?.data?.message || "เกิดข้อผิดพลาด";
      setApiError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) return (
    <div style={S.overlay}>
      <div style={{ ...S.modalBox, textAlign: "center", padding: "60px" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>⏳</div>
        <div style={{ color: "#9ca3af" }}>กำลังโหลดค่าปัจจุบัน...</div>
      </div>
    </div>
  );

  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={S.modalBox}>

        {/* Title */}
        <div style={S.modalTitle}>
          {isGlobal ? "🌍 แก้ไข Global Default" : `✏️ Config: ${bike.name}`}
        </div>
        <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "20px" }}>
          {isGlobal ? "ค่านี้ใช้กับรถทุกรุ่นที่ยังไม่มีการตั้งค่าเฉพาะ" : `ID #${bike.id} · ค่านี้ใช้กับรุ่นนี้เท่านั้น`}
        </div>

        {/* Source info */}
        {sourceInfo && (
          <div style={{ backgroundColor: "#78350f", border: "1px solid #92400e", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: "#fde68a", marginBottom: "16px" }}>
            {sourceInfo}
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div style={{ backgroundColor: "#450a0a", border: "1px solid #7f1d1d", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: "#fca5a5", marginBottom: "16px" }}>
            ❌ {apiError}
          </div>
        )}

        <div style={S.sectionBox}>
          <div style={S.sectionTitle}>🔩 Small Part (ชิ้นส่วนเล็ก)</div>
          <TimingBlock
            label="Disassemble (ถอด)"
            tier1Key="small_dis_tier1_time" tier2Key="small_dis_tier2_time"
            form={form} error={errors["small_dis"]}
            onChange={handleChange}
          />
          <TimingBlock
            label="Assemble (ประกอบ)"
            tier1Key="small_asm_tier1_time" tier2Key="small_asm_tier2_time"
            form={form} error={errors["small_asm"]}
            onChange={handleChange}
            style={{ marginTop: "12px" }}
          />
          <ScoreBlock
            keys={["small_score_tier1","small_score_tier2","small_score_tier3"]}
            form={form} error={errors["small_score"]}
            onChange={handleChange}
            style={{ marginTop: "12px" }}
          />
        </div>

        <div style={S.sectionBox}>
          <div style={S.sectionTitle}>🔧 Large Part (ชิ้นส่วนใหญ่)</div>
          <TimingBlock
            label="Disassemble (ถอด)"
            tier1Key="large_dis_tier1_time" tier2Key="large_dis_tier2_time"
            form={form} error={errors["large_dis"]}
            onChange={handleChange}
          />
          <TimingBlock
            label="Assemble (ประกอบ)"
            tier1Key="large_asm_tier1_time" tier2Key="large_asm_tier2_time"
            form={form} error={errors["large_asm"]}
            onChange={handleChange}
            style={{ marginTop: "12px" }}
          />
          <ScoreBlock
            keys={["large_score_tier1","large_score_tier2","large_score_tier3"]}
            form={form} error={errors["large_score"]}
            onChange={handleChange}
            style={{ marginTop: "12px" }}
          />
        </div>

        <div style={S.sectionBox}>
          <div style={S.sectionTitle}>⚡ Ray Grab Penalty</div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "12px" }}>
            คะแนนจะถูกคูณด้วยค่านี้เมื่อผู้เล่นใช้ Ray Grab แทนการหยิบโดยตรง<br/>
            0.5 = หาร 2 (ค่าเดิม) · 0.3 = โหดขึ้น · 1.0 = ไม่หักเลย
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ flex: 1 }}>
              <label style={S.label}>Multiplier (0.00 – 1.00)</label>
              <input
                type="number" min="0" max="1" step="0.05"
                style={{ ...S.input, ...(errors["ray"] ? S.inputErr : {}) }}
                value={form.ray_penalty_multiplier}
                onChange={e => handleChange("ray_penalty_multiplier", e.target.value)}
                onFocus={e => e.target.style.borderColor="#4f46e5"}
                onBlur={e => e.target.style.borderColor=errors["ray"]?"#ef4444":"#374151"}
              />
              {errors["ray"] && <div style={{ color: "#ef4444", fontSize: "11px", marginTop: "4px" }}>⚠️ {errors["ray"]}</div>}
            </div>
            <div style={{ textAlign: "center", backgroundColor: "#111827", borderRadius: "10px", padding: "14px 20px", minWidth: "90px" }}>
              <div style={{ fontSize: "22px", fontWeight: "800", color: parseFloat(form.ray_penalty_multiplier) < 0.5 ? "#f87171" : "#fbbf24" }}>
                -{Math.round((1 - parseFloat(form.ray_penalty_multiplier || 0)) * 100)}%
              </div>
              <div style={{ fontSize: "10px", color: "#6b7280", marginTop: "2px" }}>โทษ</div>
            </div>
          </div>
        </div>

        <div style={S.modalActions}>
          <button style={S.btnSecondary} onClick={() => setForm(DEFAULT_FORM)}>
            🔄 Reset ค่า Default
          </button>
          <div style={{ display: "flex", gap: "10px" }}>
            <button style={S.btnSecondary} onClick={onClose}>ยกเลิก</button>
            <button
              style={{ ...S.btnPrimary, flex: "none", padding: "10px 28px", opacity: saving ? 0.7 : 1 }}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "กำลังบันทึก..." : "💾 บันทึก"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

function TimingBlock({ label, tier1Key, tier2Key, form, error, onChange, style }) {
  return (
    <div style={style}>
      <div style={{ fontSize: "12px", color: "#9ca3af", marginBottom: "8px" }}>{label}</div>
      <div style={S.twoCol}>
        <div style={S.formGroup}>
          <label style={S.label}>Tier 1 (เร็ว) — วินาที</label>
          <input
            type="number" min="0.1" step="0.1"
            style={{ ...S.input, ...(error ? S.inputErr : {}) }}
            value={form[tier1Key]}
            onChange={e => onChange(tier1Key, e.target.value)}
            onFocus={e => e.target.style.borderColor="#4f46e5"}
            onBlur={e => e.target.style.borderColor=error?"#ef4444":"#374151"}
          />
        </div>
        <div style={S.formGroup}>
          <label style={S.label}>Tier 2 (กลาง) — วินาที</label>
          <input
            type="number" min="0.1" step="0.1"
            style={{ ...S.input, ...(error ? S.inputErr : {}) }}
            value={form[tier2Key]}
            onChange={e => onChange(tier2Key, e.target.value)}
            onFocus={e => e.target.style.borderColor="#4f46e5"}
            onBlur={e => e.target.style.borderColor=error?"#ef4444":"#374151"}
          />
        </div>
      </div>
      {error && <div style={{ color: "#ef4444", fontSize: "11px", marginTop: "4px" }}>⚠️ {error}</div>}
    </div>
  );
}

function ScoreBlock({ keys, form, error, onChange, style }) {
  return (
    <div style={style}>
      <div style={{ fontSize: "12px", color: "#9ca3af", marginBottom: "8px" }}>คะแนน (ต้องเรียง Tier1 &gt; Tier2 &gt; Tier3)</div>
      <div style={S.threeCol}>
        {[["Tier 1 (เร็ว)", 0], ["Tier 2 (กลาง)", 1], ["Tier 3 (ช้า)", 2]].map(([lbl, idx]) => (
          <div key={idx} style={S.formGroup}>
            <label style={S.label}>{lbl}</label>
            <input
              type="number" min="1"
              style={{ ...S.input, ...(error ? S.inputErr : {}) }}
              value={form[keys[idx]]}
              onChange={e => onChange(keys[idx], e.target.value)}
              onFocus={e => e.target.style.borderColor="#4f46e5"}
              onBlur={e => e.target.style.borderColor=error?"#ef4444":"#374151"}
            />
          </div>
        ))}
      </div>
      {error && <div style={{ color: "#ef4444", fontSize: "11px", marginTop: "4px" }}>⚠️ {error}</div>}
    </div>
  );
}
