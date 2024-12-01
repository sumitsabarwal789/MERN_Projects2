import express from "express";
import cors from "cors";
import contactRouter from "./routes/index.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/", contactRouter);

const PORT = 3000;

app.listen(PORT, () => {
  console.log("Connected to the server successfully on port", PORT);
});



