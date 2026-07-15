// src/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const pool = require('./db');
const auth = require("./authMiddleware");
const { adminOnly } = require("./authMiddleware");
const bcrypt = require('bcrypt');

router.get('/user/:userId', auth, async (req, res) => {
  const userId = req.params.userId;

  if (String(req.user.id) !== String(userId) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  try {
    const userResult = await pool.query(
      'SELECT id, full_name, email, role, last_active_at FROM users WHERE id = $1',
      [userId]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    const user = userResult.rows[0];

    const everPlayedResult = await pool.query(
      `SELECT COUNT(DISTINCT bike_id) AS count FROM sessions WHERE user_id = $1`,
      [userId]
    );
    const bikesEverPlayed = Number(everPlayedResult.rows[0].count || 0);
    const completedResult = await pool.query(
      `SELECT COUNT(DISTINCT bike_id) AS count 
       FROM playthrough_history 
       WHERE user_id = $1 AND status = 'completed'`,
      [userId]
    );
    let bikesCompleted = Number(completedResult.rows[0].count || 0);
    if (bikesCompleted === 0) {
      const fallbackCompleted = await pool.query(
        `SELECT COUNT(DISTINCT bike_id) AS count FROM sessions WHERE user_id = $1 AND status = 'completed'`,
        [userId]
      );
      bikesCompleted = Number(fallbackCompleted.rows[0].count || 0);
    }

    const bikesNotCompleted = bikesEverPlayed - bikesCompleted;
    let totalPlaySeconds = 0;
    try {
      const phTimeResult = await pool.query(
        `SELECT COALESCE(SUM(total_play_seconds), 0) AS total_seconds FROM playthrough_history WHERE user_id = $1`,
        [userId]
      );
      totalPlaySeconds = Number(phTimeResult.rows[0].total_seconds || 0);
      if (totalPlaySeconds === 0) {
        const fallbackResult = await pool.query(
          `SELECT COALESCE(SUM(total_play_seconds), 0) AS total_seconds FROM sessions WHERE user_id = $1`,
          [userId]
        );
        totalPlaySeconds = Number(fallbackResult.rows[0].total_seconds || 0);
      }
    } catch(e) {
      const fallbackResult = await pool.query(
        `SELECT COALESCE(SUM(total_play_seconds), 0) AS total_seconds FROM sessions WHERE user_id = $1`,
        [userId]
      );
      totalPlaySeconds = Number(fallbackResult.rows[0].total_seconds || 0);
    }

    let totalScore = 0;
    try {
      const phScoreResult = await pool.query(
        `SELECT COALESCE(SUM(score), 0) AS total_score FROM playthrough_history WHERE user_id = $1`,
        [userId]
      );
      totalScore = Number(phScoreResult.rows[0].total_score || 0);
      if (totalScore === 0) {
        const fallbackScore = await pool.query(
          `SELECT COALESCE(SUM(score), 0) AS total_score FROM sessions WHERE user_id = $1`,
          [userId]
        );
        totalScore = Number(fallbackScore.rows[0].total_score || 0);
      }
    } catch(e) {
      const fallbackScore = await pool.query(
        `SELECT COALESCE(SUM(score), 0) AS total_score FROM sessions WHERE user_id = $1`,
        [userId]
      );
      totalScore = Number(fallbackScore.rows[0].total_score || 0);
    }

    const lastSessionResult = await pool.query(
      `SELECT s.*, b.name AS bike_name FROM sessions s JOIN bikes b ON s.bike_id = b.id
       WHERE s.user_id = $1 ORDER BY COALESCE(s.ended_at, s.started_at) DESC LIMIT 1`,
      [userId]
    );
    const lastSession = lastSessionResult.rows[0] || null;
    const perBikeProgressResult = await pool.query(
      `
      SELECT DISTINCT ON (s.bike_id, s.scene_name)
             s.bike_id,
             s.scene_name,
             b.name || ' (' || CASE WHEN s.scene_name LIKE '%Assemble%' THEN 'Assemble' ELSE 'Disassemble' END || ')' AS bike_name,
             b.thumbnail_url, -- ✅ เพิ่มคำสั่งดึงรูปภาพ Thumbnail จากฐานข้อมูลตรงนี้!
             s.percent_complete,
             s.score,
             s.status,
             s.total_play_seconds,
             COALESCE(s.ended_at, s.started_at) AS last_played_at
      FROM sessions s
      JOIN bikes b ON s.bike_id = b.id
      WHERE s.user_id = $1
      ORDER BY s.bike_id, s.scene_name, COALESCE(s.ended_at, s.started_at) DESC
      `,
      [userId]
    );
    const bikeProgress = perBikeProgressResult.rows;
    let runHistory = [];
    try {
      const tableCheck = await pool.query(`SELECT to_regclass('public.playthrough_history')`);
      if (tableCheck.rows[0].to_regclass) {
        const historyResult = await pool.query(
          `SELECT
             ph.id,
             ph.user_id,
             ph.bike_id,
             b.name AS bike_name,
             ph.scene_name,
             ph.run_id,
             ph.status,
             ph.score,
             ph.percent_complete,
             ph.total_play_seconds,
             ph.last_played_at
           FROM playthrough_history ph
           JOIN bikes b ON ph.bike_id = b.id
           WHERE ph.user_id = $1
           ORDER BY ph.last_played_at ASC`,
          [userId]
        );
        runHistory = historyResult.rows;
      }
    } catch (e) {
      console.log("No playthrough_history table yet.");
    }
    let chartLogs = [];
    try {
      const chartResult = await pool.query(`
        SELECT
          sl.bike_id,
          b.name AS bike_name,
          sl.scene_name,
          sl.percent_complete,
          sl.total_play_seconds,
          sl.score,
          sl.created_at,
          sl.run_id
        FROM session_logs sl
        JOIN bikes b ON sl.bike_id = b.id
        WHERE sl.user_id = $1
        ORDER BY sl.created_at ASC
      `, [userId]);
      chartLogs = chartResult.rows;
    } catch (e) {
      console.log("Error fetching chart logs:", e.message);
    }

    res.json({
      user,
      summary: {
        bikesEverPlayed,
        bikesCompleted,
        bikesNotCompleted,
        totalPlaySeconds,
        totalScore, 
        lastSession,
      },
      bikeProgress,
      runHistory,
      chartLogs, 
    });
  } catch (err) {
    console.error('Error in /user/:userId', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/admin/summary', auth, adminOnly, async (req, res) => {
  try {
    const totalUsersResult = await pool.query('SELECT COUNT(*) AS count FROM users');
    const totalUsers = Number(totalUsersResult.rows[0].count || 0);
    const activeUsersResult = await pool.query('SELECT COUNT(DISTINCT user_id) AS count FROM sessions');
    const usersWithSessions = Number(activeUsersResult.rows[0].count || 0);
    const totalSessionsResult = await pool.query('SELECT COUNT(*) AS count FROM sessions');
    const totalSessions = Number(totalSessionsResult.rows[0].count || 0);
    const statusCountResult = await pool.query(`SELECT status, COUNT(*) AS count FROM sessions GROUP BY status`);
    const sessionStatusCounts = statusCountResult.rows;
    const topBikesResult = await pool.query(
      `SELECT b.id, b.name, COUNT(*) AS session_count FROM sessions s JOIN bikes b ON s.bike_id = b.id
       GROUP BY b.id, b.name ORDER BY session_count DESC LIMIT 3`
    );
    const topBikes = topBikesResult.rows;
    const sessionsPerDayResult = await pool.query(
      `SELECT DATE(started_at) AS day, COUNT(*) AS session_count FROM sessions GROUP BY DATE(started_at) ORDER BY day`
    );
    const sessionsPerDay = sessionsPerDayResult.rows;
    const bikeShareResult = await pool.query(
      `SELECT b.id, b.name, COUNT(*) AS session_count FROM sessions s JOIN bikes b ON s.bike_id = b.id
       GROUP BY b.id, b.name ORDER BY session_count DESC`
    );
    const bikeShare = bikeShareResult.rows;
    const avgPlayPerBikeResult = await pool.query(
      `SELECT b.id, b.name, AVG(s.total_play_seconds) AS avg_play_seconds FROM sessions s JOIN bikes b ON s.bike_id = b.id
       GROUP BY b.id, b.name ORDER BY b.id`
    );
    const avgPlayPerBike = avgPlayPerBikeResult.rows;

    res.json({
      totalUsers, usersWithSessions, totalSessions, sessionStatusCounts,
      topBikes, sessionsPerDay, bikeShare, avgPlayPerBike,
    });
  } catch (err) {
    console.error('Error in /admin/summary', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/user/:userId/stats/daily', auth, async (req, res) => {
  const userId = req.params.userId;

  if (String(req.user.id) !== String(userId) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  try {
    const result = await pool.query(
      `
      WITH DailyMax AS (
          SELECT 
              DATE(created_at) AS day,
              bike_id,
              CASE WHEN scene_name ILIKE '%assemble%' THEN 'Assemble' ELSE 'Disassemble' END AS mode,
              MAX(percent_complete) AS max_percent
          FROM session_logs
          WHERE user_id = $1
          GROUP BY DATE(created_at), bike_id, CASE WHEN scene_name ILIKE '%assemble%' THEN 'Assemble' ELSE 'Disassemble' END
      )
      SELECT 
          d.day, 
          b.name || ' (' || d.mode || ')' AS bike_name,
          AVG(d.max_percent) AS avg_progress
      FROM DailyMax d
      JOIN bikes b ON d.bike_id = b.id
      GROUP BY d.day, b.name, d.mode
      ORDER BY d.day ASC, bike_name ASC;
      `,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error /user stats daily', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/admin/users-progress', auth, adminOnly, async (req, res) => {
  try {
    const usersResult = await pool.query(
      `SELECT id, full_name, email, role, last_active_at FROM users WHERE role = 'user' ORDER BY id ASC`
    );

    const sessionsResult = await pool.query(`
      SELECT
        s.user_id,
        s.bike_id,
        b.name AS bike_name,
        s.scene_name,
        s.status,
        s.percent_complete,
        s.score,
        s.total_play_seconds,
        COALESCE(s.ended_at, s.started_at) AS last_played_at
      FROM sessions s
      JOIN bikes b ON s.bike_id = b.id
      ORDER BY s.user_id ASC, s.bike_id ASC, s.scene_name ASC
    `);

    const sessionsByUser = {};
    sessionsResult.rows.forEach(row => {
      if (!sessionsByUser[row.user_id]) sessionsByUser[row.user_id] = [];
      sessionsByUser[row.user_id].push(row);
    });

    const result = usersResult.rows.map(user => {
      const sessions = sessionsByUser[user.id] || [];
      const totalPlaySeconds = sessions.reduce((sum, s) => sum + Number(s.total_play_seconds || 0), 0);
      const totalScore       = sessions.reduce((sum, s) => sum + Number(s.score || 0), 0);
      const completedCount   = sessions.filter(s => s.status === 'completed').length;
      return { ...user, sessions, totalPlaySeconds, totalScore, completedCount, sessionCount: sessions.length };
    });

    res.json(result);
  } catch (err) {
    console.error('Error in /admin/users-progress', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/leaderboard', async (req, res) => {
  const mode = req.query.mode; // 'assemble' | 'disassemble' | undefined (= รวมทั้งหมด)

  // กำหนด WHERE clause เพิ่มตาม mode
  // ต้อง NOT ILIKE '%disassemble%' สำหรับ assemble เพราะคำว่า "disassemble" มีคำว่า "assemble" อยู่ด้วย
  let phWhere = '';
  let sWhere  = '';

  if (mode === 'assemble') {
    phWhere = "AND ph.scene_name ILIKE '%assemble%' AND ph.scene_name NOT ILIKE '%disassemble%'";
    sWhere  = "AND s.scene_name  ILIKE '%assemble%' AND s.scene_name  NOT ILIKE '%disassemble%'";
  } else if (mode === 'disassemble') {
    phWhere = "AND (ph.scene_name ILIKE '%disassemble%' OR ph.scene_name ILIKE '%workshop%')";
    sWhere  = "AND (s.scene_name  ILIKE '%disassemble%' OR s.scene_name  ILIKE '%workshop%')";
  }
  // ไม่มี mode = ดึงคะแนนรวมทุกโหมด (กระดาน LEADERBOARD กลาง)

  try {
    const result = await pool.query(`
      SELECT
        u.full_name AS username,
        CAST(
          COALESCE(
            (SELECT SUM(ph.score) FROM playthrough_history ph WHERE ph.user_id = u.id ${phWhere}),
            (SELECT SUM(s.score)  FROM sessions s             WHERE s.user_id  = u.id ${sWhere}),
            0
          ) AS INTEGER
        ) AS score
      FROM users u
      WHERE u.role = 'user'
      GROUP BY u.id, u.full_name
      ORDER BY score DESC
      LIMIT 4
    `);
    res.json({ entries: result.rows });
  } catch (err) {
    console.error('❌ Error fetching leaderboard:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/sync', async (req, res) => {
  const { playerID, playerName, sceneName, time, uiPartsStr, score, bikeID, bikeName, runID, isCompleted, partsData } = req.body;
  console.log(`📡 [VR Sync] ได้รับข้อมูล: ID ${playerID}, Scene: ${sceneName}, Score: ${score}, RunID: ${runID || 'N/A'}`);

  try {
    const userId = parseInt(playerID, 10) || 1;
    const partsArray = uiPartsStr ? uiPartsStr.split(',').filter(p => p.trim() !== '') : [];
    const partsCount = partsArray.length;
    let totalParts = 167;
    
    if (partsData && partsData.items && partsData.items.length > 0) {
      totalParts = partsData.items.length;
    }

    let percentComplete = Math.min((partsCount / totalParts) * 100, 100);
    
    if (isCompleted === true) {
      percentComplete = 100;
    }

    const status = percentComplete >= 100 ? 'completed' : 'in_progress';
    
    const validBikeId = parseInt(bikeID, 10) || 1; 
    const validBikeName = bikeName || (validBikeId === 2 ? 'Honda SUPER CUB C125' : 'Naked Bike');
    const validRunId = runID || 'legacy-run-001'; 

    const defaultPasswordHash = await bcrypt.hash('123456', 10);

    await pool.query(
      `INSERT INTO users (id, full_name, email, password_hash, role) 
       VALUES ($1, $2, $3, $4, 'user') 
       ON CONFLICT (id) DO NOTHING`,
      [userId, playerName || `Mechanic ${userId}`, `user${userId}@vrmoto.com`, defaultPasswordHash]
    );

    await pool.query(
      `INSERT INTO bikes (id, name, description) 
       VALUES ($1, $2, 'รถมอเตอร์ไซค์ที่ใช้ฝึกประกอบใน VR') 
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name`,
      [validBikeId, validBikeName]
    );

    await pool.query(
      `INSERT INTO sessions (user_id, bike_id, scene_name, status, total_play_seconds, percent_complete, score, started_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT (user_id, bike_id, scene_name) 
       DO UPDATE SET 
          status = CASE WHEN EXCLUDED.percent_complete >= sessions.percent_complete THEN EXCLUDED.status ELSE sessions.status END,
          total_play_seconds = EXCLUDED.total_play_seconds,
          percent_complete = GREATEST(sessions.percent_complete, EXCLUDED.percent_complete),
          score = GREATEST(sessions.score, EXCLUDED.score),
          ended_at = NOW()`,
      [userId, validBikeId, sceneName, status, time, percentComplete, score || 0]
    );

    try {
      await pool.query(`ALTER TABLE session_logs ADD COLUMN IF NOT EXISTS run_id VARCHAR(100)`);
    } catch(e) {}
    await pool.query(
      `INSERT INTO session_logs (user_id, bike_id, scene_name, percent_complete, score, total_play_seconds, run_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [userId, validBikeId, sceneName, percentComplete, score || 0, time, validRunId]
    );

    await pool.query(`
      CREATE TABLE IF NOT EXISTS playthrough_history (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        bike_id INTEGER,
        scene_name VARCHAR(100),
        run_id VARCHAR(100),
        status VARCHAR(50),
        score INTEGER,
        percent_complete NUMERIC(5,2),
        total_play_seconds NUMERIC,
        last_played_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, bike_id, scene_name, run_id)
      )
    `);

    await pool.query(`
      INSERT INTO playthrough_history (user_id, bike_id, scene_name, run_id, status, score, percent_complete, total_play_seconds, last_played_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
      ON CONFLICT (user_id, bike_id, scene_name, run_id)
      DO UPDATE SET
        status = EXCLUDED.status,
        score = EXCLUDED.score,
        percent_complete = EXCLUDED.percent_complete,
        total_play_seconds = EXCLUDED.total_play_seconds,
        last_played_at = NOW()
    `, [userId, validBikeId, sceneName, validRunId, status, score || 0, percentComplete, time]);

    await pool.query(`UPDATE users SET last_active_at = NOW() WHERE id = $1`, [userId]);

    res.status(200).json({ message: "Sync ข้อมูลสำเร็จและบันทึกประวัติแยกรอบเรียบร้อย!" });
  } catch (err) {
    console.error('❌ Error Syncing VR Data:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

function formatForUnity(row) {
  return {
    version:   row.version || 1,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
    smallPart: {
      disassemble: {
        tier1Time: parseFloat(row.small_dis_tier1_time),
        tier2Time: parseFloat(row.small_dis_tier2_time),
      },
      assemble: {
        tier1Time: parseFloat(row.small_asm_tier1_time),
        tier2Time: parseFloat(row.small_asm_tier2_time),
      },
      scoreTier1: parseInt(row.small_score_tier1, 10),
      scoreTier2: parseInt(row.small_score_tier2, 10),
      scoreTier3: parseInt(row.small_score_tier3, 10),
    },
    largePart: {
      disassemble: {
        tier1Time: parseFloat(row.large_dis_tier1_time),
        tier2Time: parseFloat(row.large_dis_tier2_time),
      },
      assemble: {
        tier1Time: parseFloat(row.large_asm_tier1_time),
        tier2Time: parseFloat(row.large_asm_tier2_time),
      },
      scoreTier1: parseInt(row.large_score_tier1, 10),
      scoreTier2: parseInt(row.large_score_tier2, 10),
      scoreTier3: parseInt(row.large_score_tier3, 10),
    },
    rayPenaltyMultiplier: parseFloat(row.ray_penalty_multiplier),
  };
}

function getUnityDefault() {
  return {
    version: 0,
    updatedAt: new Date().toISOString(),
    smallPart: {
      disassemble: { tier1Time: 1.0, tier2Time: 2.0 },
      assemble:    { tier1Time: 1.0, tier2Time: 2.0 },
      scoreTier1: 30, scoreTier2: 20, scoreTier3: 10,
    },
    largePart: {
      disassemble: { tier1Time: 1.0, tier2Time: 2.0 },
      assemble:    { tier1Time: 2.0, tier2Time: 3.0 },
      scoreTier1: 300, scoreTier2: 200, scoreTier3: 100,
    },
    rayPenaltyMultiplier: 0.5,
  };
}

router.get('/scoring-config', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM scoring_config WHERE bike_id IS NULL`
    );
    if (result.rows.length > 0) {
      return res.json(formatForUnity(result.rows[0]));
    }
    console.warn('⚠️ [ScoringConfig] Global default row not found in DB. Using hardcoded fallback.');
    res.json(getUnityDefault());
  } catch (err) {
    console.error('❌ Error fetching global scoring config:', err);
    res.json(getUnityDefault());
  }
});

router.get('/scoring-config/:bikeId', async (req, res) => {
  const bikeId = parseInt(req.params.bikeId, 10);
  if (isNaN(bikeId)) return res.status(400).json({ message: 'bikeId ต้องเป็นตัวเลข' });

  try {
    let result = await pool.query(
      `SELECT * FROM scoring_config WHERE bike_id = $1`, [bikeId]
    );

    if (result.rows.length === 0) {
      console.log(`[ScoringConfig] No per-bike config for bike #${bikeId}, using global default.`);
      result = await pool.query(
        `SELECT * FROM scoring_config WHERE bike_id IS NULL`
      );
    }

    if (result.rows.length > 0) {
      return res.json(formatForUnity(result.rows[0]));
    }

    console.warn(`⚠️ [ScoringConfig] No config found for bike #${bikeId}, using hardcoded fallback.`);
    res.json(getUnityDefault());
  } catch (err) {
    console.error(`❌ Error fetching scoring config for bike #${bikeId}:`, err);
    res.json(getUnityDefault());
  }
});

// --- ส่วนที่เพิ่มใหม่สำหรับ Scoring Config (ดึงข้อมูลให้ Unity) ---

function formatForUnity(row) {
  return {
    version:   row.version || 1,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
    smallPart: {
      disassemble: {
        tier1Time: parseFloat(row.small_dis_tier1_time),
        tier2Time: parseFloat(row.small_dis_tier2_time),
      },
      assemble: {
        tier1Time: parseFloat(row.small_asm_tier1_time),
        tier2Time: parseFloat(row.small_asm_tier2_time),
      },
      scoreTier1: parseInt(row.small_score_tier1, 10),
      scoreTier2: parseInt(row.small_score_tier2, 10),
      scoreTier3: parseInt(row.small_score_tier3, 10),
    },
    largePart: {
      disassemble: {
        tier1Time: parseFloat(row.large_dis_tier1_time),
        tier2Time: parseFloat(row.large_dis_tier2_time),
      },
      assemble: {
        tier1Time: parseFloat(row.large_asm_tier1_time),
        tier2Time: parseFloat(row.large_asm_tier2_time),
      },
      scoreTier1: parseInt(row.large_score_tier1, 10),
      scoreTier2: parseInt(row.large_score_tier2, 10),
      scoreTier3: parseInt(row.large_score_tier3, 10),
    },
    rayPenaltyMultiplier: parseFloat(row.ray_penalty_multiplier)
  };
}

function getUnityDefault() {
  return {
    version: 0, updatedAt: new Date().toISOString(),
    smallPart: { disassemble: { tier1Time: 1.0, tier2Time: 2.0 }, assemble: { tier1Time: 1.0, tier2Time: 2.0 }, scoreTier1: 30, scoreTier2: 20, scoreTier3: 10 },
    largePart: { disassemble: { tier1Time: 1.0, tier2Time: 2.0 }, assemble: { tier1Time: 2.0, tier2Time: 3.0 }, scoreTier1: 300, scoreTier2: 200, scoreTier3: 100 },
    rayPenaltyMultiplier: 0.5
  };
}

router.get('/scoring-config/global', async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM scoring_config WHERE bike_id IS NULL`);
    if (result.rows.length > 0) return res.json(formatForUnity(result.rows[0]));
    res.json(getUnityDefault());
  } catch (err) {
    res.json(getUnityDefault());
  }
});

router.get('/scoring-config/:bikeId', async (req, res) => {
  const bikeId = parseInt(req.params.bikeId, 10);
  if (isNaN(bikeId)) return res.status(400).json({ message: 'bikeId ต้องเป็นตัวเลข' });
  try {
    let result = await pool.query(`SELECT * FROM scoring_config WHERE bike_id = $1`, [bikeId]);
    if (result.rows.length === 0) {
      result = await pool.query(`SELECT * FROM scoring_config WHERE bike_id IS NULL`);
    }
    if (result.rows.length > 0) return res.json(formatForUnity(result.rows[0]));
    res.json(getUnityDefault());
  } catch (err) {
    res.json(getUnityDefault());
  }
});

module.exports = router;