import express from "express";
import cors from "cors";
import rootRouter from "./routes/index.controllers.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/", rootRouter);

app.get("/", (req, res) => {
  res.send("Hello word");
});

app.listen(3000, () => {
  console.log("Successfully connected to the server on port");
});
