// frontend/src/pages/UserDashboard.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { useParams } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";

// ==========================================
// ✅ CSS สไตล์ระดับ Premium (Dark & Gold Theme)
// ==========================================
const styles = {
  pageWrapper: {
    backgroundColor: "#111827", 
    color: "#f3f4f6",
    minHeight: "100vh",
    fontFamily: "'Poppins', 'Noto Sans Thai', sans-serif",
  },
  headerSection: {
    padding: "40px 0",
    borderBottom: "1px solid #1f2937",
    marginBottom: "40px",
  },
  mechanicTier: {
    fontSize: "14px",
    textTransform: "uppercase",
    letterSpacing: "2px",
    color: "#fbbf24", 
    marginBottom: "5px",
    fontWeight: "600",
  },
  userName: {
    fontSize: "40px",
    fontWeight: "800",
    margin: "0 0 10px 0",
    background: "linear-gradient(90deg, #f3f4f6, #a1a1aa)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  statsRow: {
    display: "flex",
    gap: "30px",
    marginTop: "20px",
    fontSize: "16px",
    color: "#9ca3af",
    flexWrap: "wrap",
  },
  statItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  statIcon: {
    color: "#38bdf8", 
  },
  sectionTitle: {
    fontSize: "24px",
    fontWeight: "700",
    marginBottom: "25px",
    marginTop: "50px",
    color: "#f3f4f6",
  },
  modelGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
    gap: "25px",
  },
  modelCard: {
    backgroundColor: "#1f2937",
    border: "1px solid #374151",
    borderRadius: "16px",
    padding: "25px",
    transition: "transform 0.2s, box-shadow 0.2s",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.3)",
  },
  modelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },
  modelName: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#f3f4f6",
    margin: "0",
    lineHeight: "1.4",
  },
  modelStatus: {
    fontSize: "11px",
    textTransform: "uppercase",
    padding: "4px 8px",
    borderRadius: "20px",
    fontWeight: "700",
    whiteSpace: "nowrap",
    marginLeft: "10px",
  },

  modelImageContainer: {
    width: "100%",
    height: "180px",
    backgroundColor: "#374151",
    borderRadius: "12px",
    overflow: "hidden",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.3)",
  },
  modelImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  timeLabel: {
    fontSize: "13px",
    color: "#9ca3af",
    marginBottom: "5px",
  },
  timeValue: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#38bdf8",
  },
  chartCard: {
    backgroundColor: "#1f2937",
    border: "1px solid #374151",
    borderRadius: "16px",
    padding: "30px",
    marginTop: "30px",
    marginBottom: "50px",
  },
  toggleBtn: {
    backgroundColor: "#1f2937",
    border: "1px solid #4b5563",
    color: "#d1d5db",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    width: "100%",
    marginTop: "25px",
    transition: "all 0.2s ease",
  },
  historySection: {
    marginTop: "20px",
    paddingTop: "20px",
    borderTop: "1px dashed #374151",
  },
  historyRow: {
    backgroundColor: "#111827",
    padding: "12px 15px",
    borderRadius: "8px",
    marginBottom: "10px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderLeft: "4px solid #38bdf8", 
  },
  historyRowSuccess: {
    borderLeft: "4px solid #10b981", 
  },
};


const PremiumProgressBar = ({ percent }) => {
  const percentage = Number(percent || 0).toFixed(1);
  return (
    <div style={{ margin: "20px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "14px" }}>
        <span style={{ color: "#9ca3af", fontWeight: "500" }}>Completion Progress</span>
        <span style={{ color: "#fbbf24", fontWeight: "700" }}>{percentage}%</span>
      </div>
      <div style={{ width: "100%", height: "12px", backgroundColor: "#374151", borderRadius: "10px", overflow: "hidden", position: "relative" }}>
        <div style={{
          width: `${percentage}%`,
          height: "100%",
          background: "linear-gradient(90deg, #38bdf8, #818cf8)", 
          borderRadius: "10px",
          transition: "width 0.5s ease-out",
          boxShadow: "0 0 10px rgba(56, 189, 248, 0.5)",
        }} />
      </div>
    </div>
  );
};


export default function UserDashboard() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [bikeProgress, setBikeProgress] = useState([]);
  const [dailyStats, setDailyStats] = useState([]); 
  const [runHistory, setRunHistory] = useState([]); 
  const [chartLogs, setChartLogs] = useState([]);
  const [expandedCard, setExpandedCard] = useState(null); 
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setLoading(true);

    Promise.all([
      axios.get(`http://${window.location.hostname}:3000/api/dashboard/user/${userId}`, {
        headers: { Authorization: "Bearer " + token },
      }),
      axios.get(`http://${window.location.hostname}:3000/api/dashboard/user/${userId}/stats/daily`, {
        headers: { Authorization: "Bearer " + token },
      })
    ])
      .then(([resMain, resDaily]) => {
        setUser(resMain.data.user);
        setSummary(resMain.data.summary);
        
        setBikeProgress(resMain.data.bikeProgress || resMain.data.bike_progress || []);
        
        setRunHistory(resMain.data.runHistory || []);
        setChartLogs(resMain.data.chartLogs || []);

        setDailyStats(resDaily.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("โหลดข้อมูลผู้ใช้ไม่สำเร็จ หรือไม่พบข้อมูลในระบบ");
        setLoading(false);
      });
  }, [userId]);


  
  const formatTime = (totalSeconds) => {
    if (!totalSeconds) return "00:00:00";
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString('th-TH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const totalPlaySeconds = summary?.totalPlaySeconds ?? summary?.total_play_seconds ?? 0;
  const bikesEverPlayed = summary?.bikesEverPlayed ?? summary?.bikes_ever_played ?? 0;
  const bikesCompleted = summary?.bikesCompleted ?? summary?.bikes_completed ?? 0;
  
  const totalScore = summary?.totalScore ?? summary?.total_score ?? 0;

  const getMechanicTier = (totalSeconds) => {
    const hours = totalSeconds / 3600;
    if (hours < 1) return "Novice Mechanic";
    if (hours < 5) return "Adept Mechanic";
    if (hours < 10) return "Expert Mechanic";
    if (hours < 20) return "Master Mechanic";
    return "Legendary Mechanic";
  };


  const lineColors = ["#fbbf24", "#38bdf8", "#34d399", "#f472b6", "#a78bfa"];

  const latestRunPerKey = {};
  runHistory.forEach(run => {
    const mode = run.scene_name?.toLowerCase().includes('assemble') ? 'Assemble' : 'Disassemble';
    const baseName = run.bike_name?.replace(/\s*\(.*?\)\s*/g, '').trim() || `Bike${run.bike_id}`;
    const key = `${baseName} (${mode})`;
    const existing = latestRunPerKey[key];
    if (!existing || new Date(run.last_played_at) > new Date(existing.last_played_at)) {
      latestRunPerKey[key] = { ...run, _key: key };
    }
  });

  const filteredLogs = {};
  chartLogs.forEach(log => {
    const mode = log.scene_name?.toLowerCase().includes('assemble') ? 'Assemble' : 'Disassemble';
    const baseName = log.bike_name?.replace(/\s*\(.*?\)\s*/g, '').trim() || `Bike${log.bike_id}`;
    const key = `${baseName} (${mode})`;
    const latestRun = latestRunPerKey[key];

    if (!latestRun) {
      if (String(log.bike_id) !== String(log.bike_id)) return; // always pass
      if (!filteredLogs[key]) filteredLogs[key] = [];
      filteredLogs[key].push(log);
      return;
    }

    if (String(log.bike_id) !== String(latestRun.bike_id)) return;

    if (latestRun.run_id && log.run_id) {
      if (log.run_id !== latestRun.run_id) return;
    } else {
      const sameBikeRuns = runHistory
        .filter(h => String(h.bike_id) === String(latestRun.bike_id) &&
          h.scene_name === latestRun.scene_name)
        .sort((a, b) => new Date(a.last_played_at) - new Date(b.last_played_at));
      const prevRun = sameBikeRuns.length > 1 ? sameBikeRuns[sameBikeRuns.length - 2] : null;
      const cutoffTime = prevRun ? new Date(prevRun.last_played_at).getTime() : 0;
      if (new Date(log.created_at).getTime() <= cutoffTime) return;
    }

    if (!filteredLogs[key]) filteredLogs[key] = [];
    filteredLogs[key].push(log);
  });


  const bikeChartPoints = {};
  const allTimestamps = new Set();

  Object.entries(filteredLogs).forEach(([key, logs]) => {
    const sorted = [...logs].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    if (sorted.length === 0) return;
    const firstTs = new Date(sorted[0].created_at).getTime();
    const startTs = firstTs - 1000; // จุด 0% ก่อนเริ่ม
    const points = [{ ts: startTs, pct: 0 }];
    allTimestamps.add(startTs);
    sorted.forEach(log => {
      const ts = new Date(log.created_at).getTime();
      points.push({ ts, pct: Number(log.percent_complete || 0) });
      allTimestamps.add(ts);
    });
    bikeChartPoints[key] = points;
  });

  const tsToLabel = {};
  Object.entries(bikeChartPoints).forEach(([key, pts]) => {
    if (pts.length >= 2) {
      const startTs = pts[0].ts + 1000; 
      const latestRun = latestRunPerKey[key];
      if (latestRun) {
        const allRuns = runHistory
          .filter(h => {
            const hMode = h.scene_name?.toLowerCase().includes('assemble') ? 'Assemble' : 'Disassemble';
            const hBase = h.bike_name?.replace(/\s*\(.*?\)\s*/g, '').trim() || `Bike${h.bike_id}`;
            return `${hBase} (${hMode})` === key && String(h.bike_id) === String(latestRun.bike_id);
          })
          .sort((a, b) => new Date(a.last_played_at) - new Date(b.last_played_at));
        const roundNum = allRuns.findIndex(r => r.run_id === latestRun.run_id) + 1;
        pts.forEach(p => { tsToLabel[p.ts] = `รอบที่ ${roundNum > 0 ? roundNum : allRuns.length}`; });
      }
    }
  });

  const sortedTs = Array.from(allTimestamps).sort((a, b) => a - b);
  const lineChartData = sortedTs.map(ts => {
    const point = { ts };
    Object.entries(bikeChartPoints).forEach(([key, pts]) => {
      // ✅ แสดงค่าเฉพาะช่วงเวลาของรอบนั้น ไม่ interpolate ข้ามรอบ
      const inRange = pts.find(p => p.ts === ts);
      if (inRange) {
        point[key] = inRange.pct;
      } else {
        // หาค่าที่อยู่ในช่วงเวลาของเส้นนี้
        const minTs = pts[0].ts;
        const maxTs = pts[pts.length - 1].ts;
        if (ts >= minTs && ts <= maxTs) {
          const prev = [...pts].reverse().find(p => p.ts <= ts);
          if (prev) point[key] = prev.pct;
        }
      }
    });
    return point;
  });

  const chartBikeNames = Object.keys(bikeChartPoints);
  const useStairChart = lineChartData.length > 1;

  
  if (error) {
    return (
      <Layout>
        <div style={{ ...styles.pageWrapper, padding: "50px", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <h1 style={{ color: "#ef4444" }}>{error}</h1>
        </div>
      </Layout>
    );
  }

  if (loading || !user || !summary) {
    return (
      <Layout>
        <div style={{ ...styles.pageWrapper, padding: "50px", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <h1 style={{ color: "#9ca3af" }}>กำลังประมวลผลข้อมูลระดับ Premium...</h1>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={styles.pageWrapper}>
        <div className="container" style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}>
          
          <div style={styles.headerSection}>
            <div style={styles.mechanicTier}>{getMechanicTier(totalPlaySeconds)}</div>
            <h1 style={styles.userName}>Workshop of {user.full_name}</h1>
            
            <div style={styles.statsRow}>
              <div style={styles.statItem}>
                <span style={styles.statIcon}>🔧</span>
                <span>ID: {user.id}</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statIcon}>⏱️</span>
                <span>Total Time: <strong>{formatTime(totalPlaySeconds)}</strong></span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statIcon}>🏆</span>
                <span>Models Completed: <strong>{bikesCompleted} / {bikesEverPlayed}</strong></span>
              </div>
              <div style={styles.statItem}>
                <span style={{color: "#fbbf24"}}>⭐</span>
                <span>Total Score: <strong style={{color: "#fbbf24", fontSize: "18px"}}>{Number(totalScore).toLocaleString()}</strong></span>
              </div>
            </div>
          </div>

          <h2 style={styles.sectionTitle}>Model Development Progress</h2>
          <div style={styles.modelGrid}>
            {bikeProgress.map((bp, idx) => {
              
              const matchingHistory = runHistory.filter(h => {
                const sameScene = bp.scene_name
                  ? h.scene_name === bp.scene_name
                  : (() => {
                      const isAssembleBP = bp.bike_name ? bp.bike_name.toLowerCase().includes('assemble') : false;
                      const isAssembleH = h.scene_name ? h.scene_name.toLowerCase().includes('assemble') : false;
                      return isAssembleBP === isAssembleH;
                    })();
                return String(h.bike_id) === String(bp.bike_id) && sameScene;
              }).sort((a, b) => new Date(a.last_played_at) - new Date(b.last_played_at));

              const completedRuns = matchingHistory.filter(h => h.status === 'completed');
              const inProgressRun = matchingHistory.filter(h => h.status === 'in_progress').pop();
              const latestRun = matchingHistory[matchingHistory.length - 1];
              const currentRun = inProgressRun || latestRun || null;
              const displayScore = currentRun ? Number(currentRun.score || 0) : Number(bp.score || 0);
              const displayTime = currentRun ? Number(currentRun.total_play_seconds || 0) : Number(bp.total_play_seconds || 0);
              const displayPercent = currentRun ? Number(currentRun.percent_complete || 0) : Number(bp.percent_complete || 0);
              const displayStatus = currentRun ? currentRun.status : bp.status;

              return (
                <div style={styles.modelCard} key={idx}>
                  <div style={styles.modelHeader}>
                    <h3 style={styles.modelName}>
                      {bp.bike_name || bp.bikeName || `Model ${bp.bike_id}`}
                    </h3>
                    <span style={{
                      ...styles.modelStatus,
                      backgroundColor: displayStatus === "completed" ? "#065f46" : "#854d0e",
                      color: displayStatus === "completed" ? "#a7f3d0" : "#fef3c7",
                    }}>
                      {displayStatus === "completed" ? "✅ Success" : "⏳ In Progress"}
                    </span>
                  </div>
                
                  <div style={styles.modelImageContainer}>
                    {bp.thumbnail_url ? (
                      <img src={bp.thumbnail_url} alt="Bike Thumbnail" style={styles.modelImage} />
                    ) : (
                      <span style={{ fontSize: "50px", opacity: 0.5 }}>🏍️</span>
                    )}
                  </div>

                  <PremiumProgressBar percent={displayPercent} />
                  
                  <div style={{ marginTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={styles.timeLabel}>Score</div>
                      <div style={{ fontSize: "20px", fontWeight: "700", color: "#fbbf24" }}>
                        {displayScore.toLocaleString()}
                      </div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={styles.timeLabel}>Active Time</div>
                      <div style={styles.timeValue}>{formatTime(displayTime)}</div>
                    </div>
                    <div style={{ fontSize: "12px", color: "#6b7280", textAlign: "right" }}>
                      <div style={{ marginBottom: "3px" }}>Last Active</div>
                      <div>{formatDate(bp.last_played_at).split(' ')[0]}</div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setExpandedCard(expandedCard === idx ? null : idx)}
                    style={styles.toggleBtn}
                  >
                    {expandedCard === idx ? "Hide Playthrough History ▲" : "View Playthrough History ▼"}
                  </button>

                  {expandedCard === idx && (
                    <div style={styles.historySection}>
                      <div style={{color: "#9ca3af", fontSize: "12px", marginBottom: "12px", fontWeight: "600", letterSpacing: "1px"}}>
                        PLAYTHROUGH RUN HISTORY
                      </div>

                      {completedRuns.length > 0 ? completedRuns.map((run, i) => (
                        <div key={i} style={{
                          ...styles.historyRow,
                          ...styles.historyRowSuccess,
                          flexDirection: "column", gap: "8px",
                        }}>
                          {/* บรรทัดบน: Attempt + วันที่สำเร็จ */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <span style={{ color: "#f3f4f6", fontWeight: "800", fontSize: "15px" }}>
                                Attempt {i + 1}
                              </span>
                              <span style={{
                                fontSize: "10px", padding: "2px 8px", borderRadius: "10px",
                                fontWeight: "700", backgroundColor: "#065f46", color: "#a7f3d0",
                              }}>
                                ✅ Completed
                              </span>
                            </div>
                            <span style={{ color: "#6b7280", fontSize: "11px" }}>
                              {formatDate(run.last_played_at)}
                            </span>
                          </div>

                          {/* บรรทัดล่าง: คะแนน + เวลา */}
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "20px" }}>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ color: "#6b7280", fontSize: "10px" }}>คะแนน</div>
                              <div style={{ color: "#fbbf24", fontWeight: "700", fontSize: "15px" }}>
                                {Number(run.score || 0).toLocaleString()} pts
                              </div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ color: "#6b7280", fontSize: "10px" }}>เวลาที่ใช้</div>
                              <div style={{ color: "#38bdf8", fontWeight: "700", fontSize: "15px" }}>
                                {formatTime(run.total_play_seconds)}
                              </div>
                            </div>
                          </div>
                        </div>
                      )) : (
                        <div style={{ textAlign: "center", padding: "10px", color: "#6b7280", fontSize: "13px" }}>
                          ยังไม่มีรอบที่ประกอบสำเร็จ 100%
                        </div>
                      )}
                    </div>
                  )}

                </div>
              );
            })}
            
            {bikeProgress.length === 0 && (
              <div style={{...styles.modelCard, textAlign: "center", gridColumn: "1/-1", padding: "50px"}}>
                <h1 style={{fontSize: "30px", color: "#6b7280"}}>ยังไม่มีโมเดลที่เริ่มดำเนินการ</h1>
              </div>
            )}
          </div>

          <h2 style={styles.sectionTitle}>Mechanic Skill Development Curve</h2>
          <div style={styles.chartCard}>
            {/* Tab ตัวเลือกกราฟ */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
              <span style={{
                fontSize: "12px", letterSpacing: "1px", fontWeight: "700",
                color: "#fbbf24", textTransform: "uppercase", alignSelf: "center"
              }}>
                {"📊 Mechanic Skill Curve (เวลา vs ความคืบหน้า)"}
              </span>
            </div>

            {lineChartData.length === 0 ? (
              <div style={{textAlign: "center", color: "#6b7280", padding: "40px 0"}}>
                <span style={{fontSize: "40px"}}>📈</span>
                <p style={{marginTop: "15px"}}>ยังไม่มีข้อมูลการเล่นเพื่อสร้างกราฟ</p>
                <p style={{fontSize: "13px", marginTop: "8px", color: "#4b5563"}}>เริ่มเล่น VR เพื่อบันทึกพัฒนาการของคุณ</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={lineChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={true} vertical={false} />
                  <XAxis
                    dataKey="ts"
                    stroke="#9ca3af"
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                    tickFormatter={(v) => {
                      const d = new Date(v);
                      return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
                    }}
                    label={{ value: "เวลา (HH:MM)", position: "insideBottom", offset: -5, fill: "#6b7280", fontSize: 12 }}
                  />
                  <YAxis
                    stroke="#9ca3af"
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <ReferenceLine y={100} stroke="#10b981" strokeDasharray="4 4" label={{ value: "100% ✓", fill: "#10b981", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "10px", color: "#f3f4f6", padding: "10px 14px" }}
                    labelStyle={{ color: "#fbbf24", fontWeight: "700", marginBottom: "6px", fontSize: "14px" }}
                    labelFormatter={(ts) => tsToLabel[ts] || `เวลา ${new Date(ts).getHours().toString().padStart(2,'0')}:${new Date(ts).getMinutes().toString().padStart(2,'0')}`}
                    formatter={(value, name) => {
                      if (name.endsWith('_time') || name.endsWith('_score')) return null;
                      return [`${Number(value).toFixed(1)}%`, name];
                    }}
                  />
                  <Legend
                    wrapperStyle={{ paddingTop: "20px", fontSize: "13px" }}
                    formatter={(value) => <span style={{ color: "#d1d5db" }}>{value}</span>}
                  />
                  {chartBikeNames.map((bikeName, index) => (
                    <Line
                      key={bikeName}
                      type="monotone"
                      dataKey={bikeName}
                      name={bikeName}
                      stroke={lineColors[index % lineColors.length]}
                      strokeWidth={3}
                      connectNulls={true}
                      dot={(props) => {
                        const { cx, cy, payload } = props;
                        const isComplete = payload[bikeName] >= 100;
                        return (
                          <circle
                            key={`dot-${props.index}`}
                            cx={cx} cy={cy}
                            r={isComplete ? 7 : 5}
                            fill={isComplete ? "#10b981" : lineColors[index % lineColors.length]}
                            stroke="#111827"
                            strokeWidth={2}
                          />
                        );
                      }}
                      activeDot={{ r: 8, stroke: lineColors[index % lineColors.length], strokeWidth: 2, fill: "#111827" }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
            <div style={{ display: "flex", justifyContent: "center", gap: "24px", marginTop: "16px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "12px", color: "#6b7280", display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }} />
                จุดสีเขียว = ประกอบสำเร็จ 100%
              </span>
              <span style={{ fontSize: "12px", color: "#6b7280" }}>
                แกน X = เวลาจริง (HH:MM) | แกน Y = % ความสำเร็จ | 1 เส้น = 1 รุ่นรถ
              </span>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}