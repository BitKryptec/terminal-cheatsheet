import express from "express";
import cors from "cors";
import { exec } from "child_process";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/run", (req, res) => {
  const cmd = req.body.command;

  exec(cmd, { maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
    if (err) return res.json({ output: stderr || err.message });
    res.json({ output: stdout || stderr });
  });
});

app.listen(5050, () => {
  console.log("Terminal backend running on http://localhost:5050");
});
