require("dotenv").config({ path: "./.env" });

const express = require("express");
const cors = require("cors");
require("./src/config/db");
const avisosRoutes = require("./src/routes/avisosRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.get("/api/health", (req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});
app.use("/api/avisos", avisosRoutes);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor ejecutándose en puerto ${port}`);
});
