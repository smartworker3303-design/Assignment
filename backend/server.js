const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors());

app.use((req, _res, next) => {
  const now = new Date()
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d{3}Z$/, "");
  console.log(`[${now}] ${req.method} ${req.path}`);
  next();
});

let connections = [
  {
    id: "conn_001",
    nickname: "Production AWS",
    accountId: "123456789012",
    region: "us-east-1",
    status: "connected",
    environment: "production",
    active: false,
  },
  {
    id: "conn_002",
    nickname: "Dev Environment",
    accountId: "987654321098",
    region: "eu-west-1",
    status: "disconnected",
    environment: "development",
    active: false,
  },
  {
    id: "conn_003",
    nickname: "Staging Account",
    accountId: "456789012345",
    region: "ap-southeast-1",
    status: "connected",
    environment: "staging",
    active: false,
  },
];

app.get("/api/connections", (_req, res) => {
  res.status(200).json(connections);
});

app.post("/api/connections/active", (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ error: "Connection id is required" });
  }

  const connection = connections.find((c) => c.id === id);
  if (!connection) {
    return res.status(404).json({ error: "Connection not found" });
  }

  connections = connections.map((c) => ({ ...c, active: c.id === id }));

  const activeConnection = connections.find((c) => c.id === id);
  return res.status(200).json({
    message: "Active connection updated",
    active: activeConnection,
  });
});

app.get("/api/connections/active", (_req, res) => {
  const activeConnection = connections.find((c) => c.active === true);

  if (!activeConnection) {
    return res.status(404).json({ error: "No active connection" });
  }

  return res.status(200).json({ connection: activeConnection });
});

app.use((err, _req, res, _next) => {
  console.error("[ERROR]", err.message || err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Cloud Connections API running on http://localhost:${PORT}`);
});
