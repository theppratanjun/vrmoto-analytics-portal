const express = require("express");
const router = express.Router();
const pool = require("./db");
const bcrypt = require("bcrypt");
const auth = require("./authMiddleware");
const { adminOnly } = require("./authMiddleware");

// ดึงผู้ใช้ทั้งหมด
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, role, created_at 
       FROM users
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// เพิ่มผู้ใช้ใหม่ (admin create user)
router.post("/", auth, adminOnly, async (req, res) => {
  const { full_name, email, password, role } = req.body;

  try {
    const hashed = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1,$2,$3,$4)`,
      [full_name, email, hashed, role]
    );

    res.json({ message: "User created" });
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// แก้ไขข้อมูลผู้ใช้
router.put("/:id", auth, adminOnly, async (req, res) => {
  const { id } = req.params;
  const { full_name, email, role } = req.body;

  try {
    // ถ้า frontend ส่ง email มาให้ update, ถ้าไม่ส่งให้คงค่าเดิมไว้
    if (email) {
      await pool.query(
        `UPDATE users
         SET full_name=$1, email=$2, role=$3, updated_at=NOW()
         WHERE id=$4`,
        [full_name, email, role, id]
      );
    } else {
      await pool.query(
        `UPDATE users
         SET full_name=$1, role=$2, updated_at=NOW()
         WHERE id=$3`,
        [full_name, role, id]
      );
    }

    res.json({ message: "User updated" });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// ลบผู้ใช้
router.delete("/:id", auth, adminOnly, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(`DELETE FROM users WHERE id=$1`, [id]);
    res.json({ message: "User deleted" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
