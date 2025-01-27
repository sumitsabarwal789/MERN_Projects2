import express from "express";
import cors from "cors";
import rootRouter from "./routes/index.controllers.js";
import dotenv from "dotenv";

dotenv.config();
const PORT = process.env.PORT;

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", rootRouter);

app.listen(PORT, () => {
  console.log("Successfully connected to the server on port", PORT);
});
