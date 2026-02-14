import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "dotenv";
import { healthRouter } from "./routes/health.js";
import { errorHandler } from "./middleware/error-handler.js";

config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/health", healthRouter);

app.get("/", (_req, res) => {
  res.json({
    name: "{{projectName}}",
    description: "{{description}}",
    status: "running",
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
