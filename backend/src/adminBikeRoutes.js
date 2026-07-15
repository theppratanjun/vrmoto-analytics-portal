// backend/src/adminBikeRoutes.js
const express = require("express");
const router = express.Router();
const pool = require("./db");
const auth = require("./authMiddleware");
const { adminOnly } = require("./authMiddleware");

// ดึงรายการรุ่นรถทั้งหมด
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, description, thumbnail_url, created_at
       FROM bikes
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching bikes:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// เพิ่มรุ่นรถ
router.post("/", auth, adminOnly, async (req, res) => {
  const { name, description, thumbnail_url } = req.body;

  try {
    await pool.query(
      `INSERT INTO bikes (name, description, thumbnail_url)
       VALUES ($1, $2, $3)`,
      [name, description, thumbnail_url]
    );
    res.json({ message: "Bike created" });
  } catch (err) {
    console.error("Create bike error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// แก้ไขรุ่นรถ
router.put("/:id", auth, adminOnly, async (req, res) => {
  const { id } = req.params;
  const { name, description, thumbnail_url } = req.body;

  try {
    await pool.query(
      `UPDATE bikes
       SET name=$1,
           description=$2,
           thumbnail_url=$3,
           updated_at=NOW()
       WHERE id=$4`,
      [name, description, thumbnail_url, id]
    );
    res.json({ message: "Bike updated" });
  } catch (err) {
    console.error("Update bike error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

// ลบรุ่นรถ
router.delete("/:id", auth, adminOnly, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(`DELETE FROM bikes WHERE id=$1`, [id]);
    res.json({ message: "Bike deleted" });
  } catch (err) {
    console.error("Delete bike error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
