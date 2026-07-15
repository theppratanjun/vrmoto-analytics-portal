// frontend/src/pages/AdminManageUsers.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";

const S = {
  page:      { backgroundColor: "#111827", color: "#f3f4f6", minHeight: "100vh", fontFamily: "'Poppins', 'Noto Sans Thai', sans-serif" },
  inner:     { maxWidth: "1100px", margin: "0 auto", padding: "0 24px 60px" },
  header:    { padding: "40px 0 28px", borderBottom: "1px solid #1f2937", marginBottom: "40px" },
  badge:     { fontSize: "13px", textTransform: "uppercase", letterSpacing: "2px", color: "#fbbf24", fontWeight: "700", marginBottom: "6px" },
  title:     { fontSize: "38px", fontWeight: "800", margin: "0", background: "linear-gradient(90deg, #f3f4f6, #a1a1aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  card:      { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)" },
  tableWrap: { overflowX: "auto", marginTop: "20px" },
  table:     { width: "100%", borderCollapse: "collapse", fontSize: "14px" },
  th:        { textAlign: "left", padding: "10px 14px", fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: "#6b7280", fontWeight: "700", borderBottom: "1px solid #374151" },
  td:        { padding: "14px", borderBottom: "1px solid #1f2937", color: "#d1d5db", verticalAlign: "middle" },
  tdBold:    { padding: "14px", borderBottom: "1px solid #1f2937", color: "#f3f4f6", fontWeight: "600", verticalAlign: "middle" },
  roleBadge: (role) => ({
    display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700",
    backgroundColor: role === "admin" ? "#1e3a5f" : "#1a2e1a",
    color:           role === "admin" ? "#60a5fa"  : "#4ade80",
  }),
  btnPrimary:   { backgroundColor: "#4f46e5", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" },
  btnSecondary: { backgroundColor: "#374151", color: "#d1d5db", border: "none", padding: "7px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" },
  btnDanger:    { backgroundColor: "#7f1d1d", color: "#fca5a5", border: "none", padding: "7px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer" },
  // Modal
  overlay:      { position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modalBox:     { backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "20px", padding: "32px", width: "420px", maxWidth: "90vw", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" },
  modalTitle:   { fontSize: "20px", fontWeight: "800", color: "#f3f4f6", marginBottom: "24px" },
  label:        { display: "block", fontSize: "12px", fontWeight: "700", color: "#6b7280", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" },
  input:        { width: "100%", backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "8px", padding: "10px 12px", color: "#f3f4f6", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  select:       { width: "100%", backgroundColor: "#111827", border: "1px solid #374151", borderRadius: "8px", padding: "10px 12px", color: "#f3f4f6", fontSize: "14px", outline: "none", boxSizing: "border-box" },
  formGroup:    { marginBottom: "18px" },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "24px" },
};

export default function AdminManageUsers() {
  const [users, setUsers]     = useState([]);
  const [editing, setEditing] = useState(null);
  const [search, setSearch]   = useState("");
  const token = localStorage.getItem("token");

  const loadUsers = () => {
    axios
      .get(`http://${window.location.hostname}:3000/api/admin/users`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then((res) => setUsers(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => { loadUsers(); }, []);

  const deleteUser = (id) => {
    if (!window.confirm("ต้องการลบผู้ใช้นี้ไหม?")) return;
    axios
      .delete(`http://${window.location.hostname}:3000/api/admin/users/${id}`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then(() => loadUsers())
      .catch((err) => console.error(err));
  };

  const filtered = users.filter((u) =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    String(u.id).includes(search) ||
    u.role?.includes(search)
  );

  return (
    <Layout>
      <div style={S.page}>
        <div style={S.inner}>

          {/* Header */}
          <div style={S.header}>
            <div style={S.badge}>⚙️ ADMIN — จัดการผู้ใช้</div>
            <h1 style={S.title}>User Management</h1>
          </div>

          <div style={S.card}>
            {/* Toolbar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "4px" }}>
              <span style={{ fontSize: "14px", color: "#9ca3af" }}>
                ทั้งหมด <strong style={{ color: "#f3f4f6" }}>{users.length}</strong> คน
              </span>
              <input
                style={{ ...S.input, width: "220px" }}
                placeholder="🔍 ค้นหา ชื่อ / ID / role"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Table */}
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>ID</th>
                    <th style={S.th}>ชื่อ-นามสกุล</th>
                    <th style={S.th}>บทบาท</th>
                    <th style={{ ...S.th, width: 160 }}>จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#111827"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}>
                      <td style={S.td}><code style={{ color: "#38bdf8" }}>#{u.id}</code></td>
                      <td style={S.tdBold}>{u.full_name}</td>
                      <td style={S.td}><span style={S.roleBadge(u.role)}>{u.role}</span></td>
                      <td style={S.td}>
                        <button style={{ ...S.btnSecondary, marginRight: 6 }} onClick={() => setEditing(u)}>✏️ แก้ไข</button>
                        <button style={S.btnDanger} onClick={() => deleteUser(u.id)}>🗑️ ลบ</button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={4} style={{ ...S.td, textAlign: "center", padding: "32px", color: "#6b7280" }}>ไม่พบผู้ใช้</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {editing && <EditModal editing={editing} close={() => setEditing(null)} reload={loadUsers} />}
    </Layout>
  );
}

function EditModal({ editing, close, reload }) {
  const [full_name, setFullName] = useState(editing.full_name);
  const [role, setRole]          = useState(editing.role);
  const token = localStorage.getItem("token");

  const update = () => {
    axios
      .put(
        `http://${window.location.hostname}:3000/api/admin/users/${editing.id}`,
        { full_name, role },
        { headers: { Authorization: "Bearer " + token } }
      )
      .then(() => { reload(); close(); })
      .catch((err) => console.error(err));
  };

  return (
    <div style={S.overlay} onClick={(e) => e.target === e.currentTarget && close()}>
      <div style={S.modalBox}>
        <div style={S.modalTitle}>
          ✏️ แก้ไขผู้ใช้ <code style={{ color: "#38bdf8", fontSize: "16px" }}>#{editing.id}</code>
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>ชื่อ-นามสกุล</label>
          <input style={S.input} value={full_name} onChange={(e) => setFullName(e.target.value)} placeholder="ชื่อ นามสกุล" />
        </div>

        <div style={S.formGroup}>
          <label style={S.label}>บทบาท</label>
          <select style={S.select} value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
        </div>

        <div style={S.modalActions}>
          <button style={S.btnSecondary} onClick={close}>ยกเลิก</button>
          <button style={S.btnPrimary} onClick={update}>💾 บันทึก</button>
        </div>
      </div>
    </div>
  );
}
