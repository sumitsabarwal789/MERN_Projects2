const express = require("express");
const cors = require("cors");
const rootRouter = require("../backend/routes/index");

const app = express();
app.use(cors());
app.use(express.json()); //Used to parse JSON bodies

app.use("/api/v1", rootRouter);

app.listen(process.env.PORT);
