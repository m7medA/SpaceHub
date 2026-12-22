import express from "express";

const app = express();

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    status: "OK",
    message: "SpaceHub API is running",
  });
});

export default app;
