import express from "express";
import rootRouter from "../routes/contact.js";

const app = express();

app.use("/contacts", rootRouter);

export default app;
