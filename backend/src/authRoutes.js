// src/authRoutes.js
const express = require("express");
const router = express.Router();
const pool = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

router.post("/login", async (req, res) => {
  const { id, password } = req.body; // ✅ เปลี่ยนมารับค่า id

  console.log("Login attempt with ID:", id);

  try {
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({ message: "กรุณากรอก ID เกม เป็นตัวเลขเท่านั้น" });
    }

    const userResult = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [userId]
    );

    if (userResult.rows.length === 0) {
      console.log("User not found");
      return res.status(401).json({ message: "ไม่พบ ID นี้ในระบบ หรือรหัสผ่านไม่ถูกต้อง!" }); //ไม่พบ ID นี้ในระบบ
    }

    const user = userResult.rows[0];

    const match = await bcrypt.compare(password, user.password_hash || "");
    
    if (!match) {
      return res.status(401).json({ message: "ไม่พบ ID นี้ในระบบ หรือรหัสผ่านไม่ถูกต้อง!" }); //รหัสผ่านไม่ถูกต้อง
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        role: user.role,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Login error", err);
    res.status(500).json({ message: "Server error" });
  }
});

// สมัครสมาชิกผ่านหน้าเว็บ (ใช้ ID เกม)
router.post("/register", async (req, res) => {
  const { id, full_name, password } = req.body;

  if (!id || !full_name || !password) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
  }

  try {
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      return res.status(400).json({ message: "ID เกม ต้องเป็นตัวเลขเท่านั้น" });
    }

    // เช็กว่า ID นี้มีในระบบแล้วหรือยัง
    const existing = await pool.query(
      "SELECT id FROM users WHERE id = $1",
      [userId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "ID เกมนี้ มีในระบบแล้ว" });
    }

    // hash รหัสผ่าน
    const passwordHash = await bcrypt.hash(password, 10);

    // ใส่ user ใหม่ลง DB โดยสร้าง email หลอกให้ตรง format ของตาราง
    const result = await pool.query(
      `INSERT INTO users (id, full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, role`,
      [userId, full_name, `user${userId}@vrmoto.com`, passwordHash, "user"]
    );

    const newUser = result.rows[0];

    return res.status(201).json({
      message: "สมัครสมาชิกสำเร็จ",
      user: newUser,
    });
  } catch (err) {
    console.error("Register error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;