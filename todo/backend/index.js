const express = require("express");
const cors = require("cors");
const rootRouter = require("../backend/todo.controller.js");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

// const todoBody = z.object({
//   todoItem: z.string(),
// });

// app.post("/todo", async (req, res) => {
//   const validation = todoBody.safeParse(req.body);
//   if (!validation) {
//     res.status(411).json({
//       msg: "Please enter something in the input",
//     });
//   }

//   const todo = Todo.create({
//     todoItem: req.body.todoItem,
//   });

//   res.json({
//     msg: "uploaded info successfully",
//   });
// });

app.use("/api", rootRouter);

app.listen(PORT, () => {
  console.log("Connected to the server successfully on port", PORT);
});
