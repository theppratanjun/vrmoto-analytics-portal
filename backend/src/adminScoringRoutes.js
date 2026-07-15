// backend/src/adminScoringRoutes.js
const express = require("express");
const router  = express.Router();
const pool    = require("./db");
const auth    = require("./authMiddleware");
const { adminOnly } = require("./authMiddleware");

function getHardcodedDefault() {
  return {
    bike_id: null,
    small_dis_tier1_time: 1.0, small_dis_tier2_time: 2.0,
    small_asm_tier1_time: 1.0, small_asm_tier2_time: 2.0,
    small_score_tier1: 30,  small_score_tier2: 20,  small_score_tier3: 10,
    large_dis_tier1_time: 1.0, large_dis_tier2_time: 2.0,
    large_asm_tier1_time: 2.0, large_asm_tier2_time: 3.0,
    large_score_tier1: 300, large_score_tier2: 200, large_score_tier3: 100,
    ray_penalty_multiplier: 0.5,
    version: 0,
    updated_by_name: null,
    updated_at: null,
    source: "hardcoded_default",
  };
}

async function getConfigWithFallback(bikeId) {
  // 1. ลองดึงของ bike นั้นก่อน
  const bikeResult = await pool.query(
    `SELECT sc.*, u.full_name AS updated_by_name
     FROM scoring_config sc
     LEFT JOIN users u ON sc.updated_by = u.id
     WHERE sc.bike_id = $1`,
    [bikeId]
  );
  if (bikeResult.rows.length > 0)
    return { ...bikeResult.rows[0], source: "per_bike" };

  const globalResult = await pool.query(
    `SELECT sc.*, u.full_name AS updated_by_name
     FROM scoring_config sc
     LEFT JOIN users u ON sc.updated_by = u.id
     WHERE sc.bike_id IS NULL`
  );
  if (globalResult.rows.length > 0)
    return { ...globalResult.rows[0], source: "global_default" };
  return getHardcodedDefault();
}

function validateScoringBody(body) {
  const {
    small_dis_tier1_time, small_dis_tier2_time,
    small_asm_tier1_time, small_asm_tier2_time,
    small_score_tier1, small_score_tier2, small_score_tier3,
    large_dis_tier1_time, large_dis_tier2_time,
    large_asm_tier1_time, large_asm_tier2_time,
    large_score_tier1, large_score_tier2, large_score_tier3,
    ray_penalty_multiplier,
  } = body;

  const errors = [];
  const f = parseFloat;
  const i = parseInt;

  if (f(small_dis_tier1_time) >= f(small_dis_tier2_time))
    errors.push("Small Dis: Tier1 time ต้องน้อยกว่า Tier2 time");
  if (f(small_asm_tier1_time) >= f(small_asm_tier2_time))
    errors.push("Small Asm: Tier1 time ต้องน้อยกว่า Tier2 time");
  if (f(large_dis_tier1_time) >= f(large_dis_tier2_time))
    errors.push("Large Dis: Tier1 time ต้องน้อยกว่า Tier2 time");
  if (f(large_asm_tier1_time) >= f(large_asm_tier2_time))
    errors.push("Large Asm: Tier1 time ต้องน้อยกว่า Tier2 time");
  if (!(i(small_score_tier1) > i(small_score_tier2) && i(small_score_tier2) > i(small_score_tier3)))
    errors.push("Small Part: คะแนนต้องเรียง Tier1 > Tier2 > Tier3");
  if (!(i(large_score_tier1) > i(large_score_tier2) && i(large_score_tier2) > i(large_score_tier3)))
    errors.push("Large Part: คะแนนต้องเรียง Tier1 > Tier2 > Tier3");
  if (f(ray_penalty_multiplier) < 0 || f(ray_penalty_multiplier) > 1)
    errors.push("Ray Penalty Multiplier ต้องอยู่ระหว่าง 0.00 ถึง 1.00");
  return errors;
}

async function upsertConfig(bikeId, body, adminId) {
  const {
    small_dis_tier1_time, small_dis_tier2_time,
    small_asm_tier1_time, small_asm_tier2_time,
    small_score_tier1, small_score_tier2, small_score_tier3,
    large_dis_tier1_time, large_dis_tier2_time,
    large_asm_tier1_time, large_asm_tier2_time,
    large_score_tier1, large_score_tier2, large_score_tier3,
    ray_penalty_multiplier,
  } = body;

  const values = [
    small_dis_tier1_time, small_dis_tier2_time,
    small_asm_tier1_time, small_asm_tier2_time,
    small_score_tier1, small_score_tier2, small_score_tier3,
    large_dis_tier1_time, large_dis_tier2_time,
    large_asm_tier1_time, large_asm_tier2_time,
    large_score_tier1, large_score_tier2, large_score_tier3,
    ray_penalty_multiplier, adminId,
  ];

  if (bikeId === null) {
    await pool.query(`
      INSERT INTO scoring_config (
        bike_id,
        small_dis_tier1_time, small_dis_tier2_time,
        small_asm_tier1_time, small_asm_tier2_time,
        small_score_tier1, small_score_tier2, small_score_tier3,
        large_dis_tier1_time, large_dis_tier2_time,
        large_asm_tier1_time, large_asm_tier2_time,
        large_score_tier1, large_score_tier2, large_score_tier3,
        ray_penalty_multiplier, updated_by, updated_at, version
      ) VALUES (
        NULL,
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,
        NOW(), 1
      )
      ON CONFLICT ((bike_id IS NULL)) WHERE bike_id IS NULL
      DO UPDATE SET
        small_dis_tier1_time=$1, small_dis_tier2_time=$2,
        small_asm_tier1_time=$3, small_asm_tier2_time=$4,
        small_score_tier1=$5,    small_score_tier2=$6,    small_score_tier3=$7,
        large_dis_tier1_time=$8, large_dis_tier2_time=$9,
        large_asm_tier1_time=$10,large_asm_tier2_time=$11,
        large_score_tier1=$12,   large_score_tier2=$13,   large_score_tier3=$14,
        ray_penalty_multiplier=$15,
        updated_by=$16,
        updated_at=NOW(),
        version=scoring_config.version + 1
    `, values);
  } else {
    await pool.query(`
      INSERT INTO scoring_config (
        bike_id,
        small_dis_tier1_time, small_dis_tier2_time,
        small_asm_tier1_time, small_asm_tier2_time,
        small_score_tier1, small_score_tier2, small_score_tier3,
        large_dis_tier1_time, large_dis_tier2_time,
        large_asm_tier1_time, large_asm_tier2_time,
        large_score_tier1, large_score_tier2, large_score_tier3,
        ray_penalty_multiplier, updated_by, updated_at, version
      ) VALUES (
        $17,
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,
        NOW(), 1
      )
      ON CONFLICT (bike_id)
      DO UPDATE SET
        small_dis_tier1_time=$1, small_dis_tier2_time=$2,
        small_asm_tier1_time=$3, small_asm_tier2_time=$4,
        small_score_tier1=$5,    small_score_tier2=$6,    small_score_tier3=$7,
        large_dis_tier1_time=$8, large_dis_tier2_time=$9,
        large_asm_tier1_time=$10,large_asm_tier2_time=$11,
        large_score_tier1=$12,   large_score_tier2=$13,   large_score_tier3=$14,
        ray_penalty_multiplier=$15,
        updated_by=$16,
        updated_at=NOW(),
        version=scoring_config.version + 1
    `, [...values, bikeId]); 
  }
}

router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        sc.*,
        b.name           AS bike_name,
        b.thumbnail_url  AS bike_thumbnail,
        u.full_name      AS updated_by_name
      FROM scoring_config sc
      LEFT JOIN bikes b ON sc.bike_id = b.id
      LEFT JOIN users u ON sc.updated_by = u.id
      ORDER BY sc.bike_id ASC NULLS FIRST
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching all scoring configs:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/bikes", auth, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        b.id,
        b.name,
        b.thumbnail_url,
        CASE WHEN sc.id IS NOT NULL THEN true ELSE false END AS has_custom_config,
        sc.version,
        sc.updated_at,
        u.full_name AS updated_by_name
      FROM bikes b
      LEFT JOIN scoring_config sc ON sc.bike_id = b.id
      LEFT JOIN users u ON sc.updated_by = u.id
      ORDER BY b.id ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching bikes for scoring page:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/global", auth, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT sc.*, u.full_name AS updated_by_name
      FROM scoring_config sc
      LEFT JOIN users u ON sc.updated_by = u.id
      WHERE sc.bike_id IS NULL
    `);
    if (result.rows.length > 0) {
      res.json({ ...result.rows[0], source: "global" });
    } else {
      res.json({ ...getHardcodedDefault(), source: "hardcoded_default" });
    }
  } catch (err) {
    console.error("Error fetching global config:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/:bikeId", auth, adminOnly, async (req, res) => {
  const bikeId = parseInt(req.params.bikeId, 10);
  if (isNaN(bikeId)) return res.status(400).json({ message: "bikeId ต้องเป็นตัวเลข" });
  try {
    const config = await getConfigWithFallback(bikeId);
    res.json(config);
  } catch (err) {
    console.error("Error fetching scoring config:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.put("/global", auth, adminOnly, async (req, res) => {
  const errors = validateScoringBody(req.body);
  if (errors.length > 0)
    return res.status(400).json({ message: "Validation failed", errors });
  try {
    await upsertConfig(null, req.body, req.user.id);
    res.json({ message: "Global default config saved" });
  } catch (err) {
    console.error("Error saving global config:", err);
    res.status(500).json({ message: "Server Error: " + err.message });
  }
});

router.put("/:bikeId", auth, adminOnly, async (req, res) => {
  const bikeId = parseInt(req.params.bikeId, 10);
  if (isNaN(bikeId)) return res.status(400).json({ message: "bikeId ต้องเป็นตัวเลข" });

  // ตรวจว่า bike มีอยู่จริง
  const bikeCheck = await pool.query("SELECT id FROM bikes WHERE id = $1", [bikeId]);
  if (bikeCheck.rows.length === 0)
    return res.status(404).json({ message: `ไม่พบรุ่นรถ ID ${bikeId}` });

  const errors = validateScoringBody(req.body);
  if (errors.length > 0)
    return res.status(400).json({ message: "Validation failed", errors });

  try {
    await upsertConfig(bikeId, req.body, req.user.id);
    res.json({ message: `Scoring config for bike #${bikeId} saved` });
  } catch (err) {
    console.error("Error saving per-bike config:", err);
    res.status(500).json({ message: "Server Error: " + err.message });
  }
});

router.delete("/:bikeId", auth, adminOnly, async (req, res) => {
  const bikeId = parseInt(req.params.bikeId, 10);
  if (isNaN(bikeId)) return res.status(400).json({ message: "bikeId ต้องเป็นตัวเลข" });
  try {
    const result = await pool.query(
      "DELETE FROM scoring_config WHERE bike_id = $1 RETURNING id",
      [bikeId]
    );
    if (result.rowCount === 0)
      return res.status(404).json({ message: "ไม่มี custom config ของรุ่นนี้อยู่แล้ว" });
    res.json({ message: `Config ของ bike #${bikeId} ถูกลบแล้ว (จะใช้ Global Default แทน)` });
  } catch (err) {
    console.error("Error deleting per-bike config:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
