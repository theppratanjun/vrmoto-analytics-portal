require("dotenv").config();
const express = require("express");
const cors = require("cors");

const dashboardRoutes = require("./dashboardRoutes");
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const adminUserRoutes = require("./adminUserRoutes");
const adminBikeRoutes = require("./adminBikeRoutes");
const adminScoringRoutes = require("./adminScoringRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true, parameterLimit: 100000 }));

app.get("/", (req, res) => {
  res.send("VR Motorcycle Assembly Dashboard Backend is running!");
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin/users", adminUserRoutes); 
app.use("/api/admin/bikes", adminBikeRoutes);
app.use("/api/admin/scoring", adminScoringRoutes);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});