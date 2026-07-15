-- =============================================================
-- scoring_config_migration.sql
-- รัน 1 ครั้งบน PostgreSQL เพื่อสร้าง table ใหม่
-- safe: ใช้ IF NOT EXISTS ทุกที่ รันซ้ำได้ไม่มี error
-- =============================================================

CREATE TABLE IF NOT EXISTS scoring_config (
  id       SERIAL PRIMARY KEY,

  -- NULL  = Global Default (ใช้กับรถทุกรุ่นที่ยังไม่มี config ของตัวเอง)
  -- > 0   = Per-bike config (ผูกกับ bike รุ่นนั้น)
  bike_id  INTEGER UNIQUE REFERENCES bikes(id) ON DELETE CASCADE,

  -- ─── Small Part ──────────────────────────────────────────
  small_dis_tier1_time   NUMERIC(5,2) DEFAULT 1.00 NOT NULL,
  small_dis_tier2_time   NUMERIC(5,2) DEFAULT 2.00 NOT NULL,
  small_asm_tier1_time   NUMERIC(5,2) DEFAULT 1.00 NOT NULL,
  small_asm_tier2_time   NUMERIC(5,2) DEFAULT 2.00 NOT NULL,
  small_score_tier1      INTEGER      DEFAULT 30   NOT NULL,
  small_score_tier2      INTEGER      DEFAULT 20   NOT NULL,
  small_score_tier3      INTEGER      DEFAULT 10   NOT NULL,

  -- ─── Large Part ──────────────────────────────────────────
  large_dis_tier1_time   NUMERIC(5,2) DEFAULT 1.00 NOT NULL,
  large_dis_tier2_time   NUMERIC(5,2) DEFAULT 2.00 NOT NULL,
  large_asm_tier1_time   NUMERIC(5,2) DEFAULT 2.00 NOT NULL,
  large_asm_tier2_time   NUMERIC(5,2) DEFAULT 3.00 NOT NULL,
  large_score_tier1      INTEGER      DEFAULT 300  NOT NULL,
  large_score_tier2      INTEGER      DEFAULT 200  NOT NULL,
  large_score_tier3      INTEGER      DEFAULT 100  NOT NULL,

  -- ─── Ray Penalty ─────────────────────────────────────────
  ray_penalty_multiplier NUMERIC(3,2) DEFAULT 0.50 NOT NULL
    CONSTRAINT ray_multiplier_range CHECK (ray_penalty_multiplier >= 0 AND ray_penalty_multiplier <= 1),

  -- ─── Versioning & Audit ──────────────────────────────────
  version      INTEGER   DEFAULT 1   NOT NULL,
  updated_by   INTEGER   REFERENCES users(id) ON DELETE SET NULL,
  updated_at   TIMESTAMP DEFAULT NOW() NOT NULL,
  created_at   TIMESTAMP DEFAULT NOW() NOT NULL,

  -- ─── Validation: เวลา tier1 ต้องน้อยกว่า tier2 (DB level) ─
  CONSTRAINT small_dis_time_order CHECK (small_dis_tier1_time < small_dis_tier2_time),
  CONSTRAINT small_asm_time_order CHECK (small_asm_tier1_time < small_asm_tier2_time),
  CONSTRAINT large_dis_time_order CHECK (large_dis_tier1_time < large_dis_tier2_time),
  CONSTRAINT large_asm_time_order CHECK (large_asm_tier1_time < large_asm_tier2_time),

  -- ─── Validation: คะแนน tier1 > tier2 > tier3 (DB level) ───
  CONSTRAINT small_score_order CHECK (small_score_tier1 > small_score_tier2 AND small_score_tier2 > small_score_tier3),
  CONSTRAINT large_score_order CHECK (large_score_tier1 > large_score_tier2 AND large_score_tier2 > large_score_tier3)
);

-- ─── Partial Unique Index สำหรับ Global Default row ──────────
-- PostgreSQL: NULL != NULL ใน UNIQUE constraint ปกติ
-- ต้องใช้ partial index แยกต่างหากเพื่อให้ ON CONFLICT ทำงานได้
CREATE UNIQUE INDEX IF NOT EXISTS scoring_config_global_idx
  ON scoring_config ((bike_id IS NULL))
  WHERE bike_id IS NULL;

-- ─── Insert Global Default row (ถ้ายังไม่มี) ────────────────
INSERT INTO scoring_config (bike_id) VALUES (NULL)
ON CONFLICT ((bike_id IS NULL)) WHERE bike_id IS NULL
DO NOTHING;

-- ─── Comment ─────────────────────────────────────────────────
COMMENT ON TABLE scoring_config IS
  'เก็บเกณฑ์การให้คะแนน VR game แยกตามรุ่นรถ (bike_id IS NULL = Global Default)';
COMMENT ON COLUMN scoring_config.bike_id IS
  'NULL = Global Default fallback / integer = per-bike config';
COMMENT ON COLUMN scoring_config.version IS
  'เพิ่มอัตโนมัติ +1 ทุกครั้งที่ save เพื่อ debug ว่า Unity ใช้ config รุ่นไหน';
