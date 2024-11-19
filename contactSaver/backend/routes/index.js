import express from "express";
import rootRouter from "../routes/contact.js";

const app = express();

app.use("/v1", rootRouter);

export default app;
