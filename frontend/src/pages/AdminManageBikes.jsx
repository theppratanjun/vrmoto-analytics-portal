// frontend/src/pages/AdminManageBikes.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";

const S = {
  page:        { backgroundColor: "#111827", color: "#f3f4f6", minHeight: "100vh", fontFamily: "'Poppins', 'Noto Sans Thai', sans-serif" },
  inner:       { maxWidth: "1100px", margin: "0 auto", padding: "0 24px 60px" },
  header:      { padding: "40px 0 28px", borderBottom: "1px solid #1f2937", marginBottom: "40px" },
  badge:       { fontSize: "13px", textTransform: "uppercase", letterSpacing: "2px", color: "#fbbf24", fontWeight: "700", marginBottom: "6px" },
  title:       { fontSize: "38px", fontWeight: "800", margin: "0", background: "linear-gradient(90deg, #f3f4f6, #a1a1aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  card:        { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)" },
  bikeGrid:    { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "18px", marginTop: "20px" },
  bikeCard:    { backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "14px", overflow: "hidden", transition: "border-color 0.2s, box-shadow 0.2s" },
  bikeImg:     { width: "100%", height: "160px", objectFit: "cover", backgroundColor: "#374151" },
  bikeImgPlaceholder: { width: "100%", height: "160px", backgroundColor: "#1f2937", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "48px" },
  bikeBody:    { padding: "18px" },
  bikeName:    { fontSize: "16px", fontWeight: "700", color: "#f3f4f6", marginBottom: "4px" },
  bikeDesc:    { fontSize: "13px", color: "#6b7280", marginBottom: "14px", lineHeight: "1.5", minHeight: "38px" },
  bikeActions: { display: "flex", gap: "8px" },
  idBadge:     { display: "inline-block", backgroundColor: "#1a2035", color: "#818cf8", padding: "2px 8px", borderRadius: "6px", fontSize: "12px", fontWeight: "700", marginBottom: "6px" },
  btnAdd:       { backgroundColor: "#4f46e5", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" },
  btnPrimary:   { backgroundColor: "#4f46e5", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer", flex: 1 },
  btnSecondary: { backgroundColor: "#374151", color: "#d1d5db", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer", flex: 1 },
  btnDanger:    { backgroundColor: "#7f1d1d", color: "#fca5a5", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" },
  // Modal
  overlay:      { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modalBox:     { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "20px", padding: "32px", width: "460px", maxWidth: "92vw", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" },
  modalTitle:   { fontSize: "20px", fontWeight: "800", color: "#f3f4f6", marginBottom: "24px" },
  label:        { display: "block", fontSize: "12px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" },
  input:        { width: "100%", backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "8px", padding: "10px 12px", color: "#f3f4f6", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  textarea:     { width: "100%", backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "8px", padding: "10px 12px", color: "#f3f4f6", fontSize: "14px", outline: "none", resize: "vertical", boxSizing: "border-box" },
  formGroup:    { marginBottom: "18px" },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "24px" },
};

export default function AdminManageBikes() {
  const [bikes, setBikes]       = useState([]);
  const [editing, setEditing]   = useState(null);
  const [creating, setCreating] = useState(false);
  const token = localStorage.getItem("token");

  const loadBikes = () => {
    axios
      .get(`http://${window.location.hostname}:3000/api/admin/bikes`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then((res) => setBikes(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => { loadBikes(); }, []);

  const deleteBike = (id) => {
    if (!window.confirm("ต้องการลบรุ่นรถนี้ไหม?")) return;
    axios
      .delete(`http://${window.location.hostname}:3000/api/admin/bikes/${id}`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then(() => loadBikes())
      .catch((err) => console.error(err));
  };

  return (
    <Layout>
      <div style={S.page}>
        <div style={S.inner}>

          {/* Header */}
          <div style={S.header}>
            <div style={S.badge}>⚙️ ADMIN — จัดการรุ่นรถ</div>
            <h1 style={S.title}>Bike Management</h1>
          </div>

          <div style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "14px", color: "#9ca3af" }}>
                รุ่นรถทั้งหมด <strong style={{ color: "#f3f4f6" }}>{bikes.length}</strong> รุ่น
              </span>
              <button style={S.btnAdd} onClick={() => setCreating(true)}>
                <span>＋</span> เพิ่มรุ่นรถใหม่
              </button>
            </div>

            {/* Bike Card Grid */}
            <div style={S.bikeGrid}>
              {bikes.length === 0 && (
                <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "48px 0", color: "#6b7280" }}>
                  <div style={{ fontSize: "40px", marginBottom: "12px" }}>🏍️</div>
                  <div>ยังไม่มีรุ่นรถในระบบ</div>
                </div>
              )}
              {bikes.map((b) => (
                <div
                  key={b.id}
                  style={S.bikeCard}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#4f46e5"; e.currentTarget.style.boxShadow = "0 0 0 1px #4f46e5"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#374151"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  {b.thumbnail_url ? (
                    <img src={b.thumbnail_url} alt={b.name} style={S.bikeImg}
                      onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
                  ) : null}
                  <div style={{ ...S.bikeImgPlaceholder, display: b.thumbnail_url ? "none" : "flex" }}>🏍️</div>

                  <div style={S.bikeBody}>
                    <div style={S.idBadge}>ID #{b.id}</div>
                    <div style={S.bikeName}>{b.name}</div>
                    <div style={S.bikeDesc}>{b.description || "ไม่มีคำอธิบาย"}</div>
                    <div style={S.bikeActions}>
                      <button style={S.btnSecondary} onClick={() => setEditing(b)}>✏️ แก้ไข</button>
                      <button style={S.btnDanger} onClick={() => deleteBike(b.id)}>🗑️ ลบ</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {creating && <BikeModal mode="create" close={() => setCreating(false)} reload={loadBikes} />}
      {editing  && <BikeModal mode="edit"   bike={editing} close={() => setEditing(null)} reload={loadBikes} />}
    </Layout>
  );
}

function BikeModal({ mode, bike, close, reload }) {
  const [name, setName]                   = useState(bike?.name || "");
  const [description, setDescription]     = useState(bike?.description || "");
  const [thumbnail_url, setThumbnailUrl]  = useState(bike?.thumbnail_url || "");
  const token = localStorage.getItem("token");
  const isEdit = mode === "edit";

  const submit = () => {
    const payload = { name, description, thumbnail_url };
    const req = isEdit
      ? axios.put(`http://${window.location.hostname}:3000/api/admin/bikes/${bike.id}`, payload, { headers: { Authorization: "Bearer " + token } })
      : axios.post(`http://${window.location.hostname}:3000/api/admin/bikes`, payload, { headers: { Authorization: "Bearer " + token } });
    req.then(() => { reload(); close(); }).catch((err) => console.error(err));
  };

  return (
    <div style={S.overlay} onClick={(e) => e.target === e.currentTarget && close()}>
      <div style={S.modalBox}>
        <div style={S.modalTitle}>
          {isEdit ? `✏️ แก้ไขรุ่นรถ #${bike.id}` : "🏍️ เพิ่มรุ่นรถใหม่"}
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>ชื่อรุ่น</label>
          <input style={S.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น Kawasaki Ninja 400" />
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>คำอธิบาย (optional)</label>
          <textarea style={S.textarea} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="รายละเอียดเพิ่มเติม..." />
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>Thumbnail URL (optional)</label>
          <input style={S.input} value={thumbnail_url} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://example.com/image.png" />
          {thumbnail_url && (
            <div style={{ marginTop: "10px", borderRadius: "8px", overflow: "hidden", height: "100px", backgroundColor: "#111827" }}>
              <img src={thumbnail_url} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => { e.target.style.display = "none"; }} />
            </div>
          )}
        </div>

        <div style={S.modalActions}>
          <button style={S.btnSecondary} onClick={close}>ยกเลิก</button>
          <button style={{ ...S.btnPrimary, flex: "none", padding: "10px 24px" }} onClick={submit}>💾 บันทึก</button>
        </div>
      </div>
    </div>
  );
}
