const express = require("express");
const z = require("zod");
const Todo = require("../backend/db.js");

const router = express.Router();

// Zod schema for request body validation
const todoBody = z.object({
  todoItem: z.string(),
});

router.post("/todo", async (req, res) => {
  // Validate the request body
  const validation = todoBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(411).json({
      msg: "Please enter something in the input",
    });
  }

  try {
    const currentDate = new Date();
    // Create a new todo item
    const todo = await Todo.create({
      todoItem: req.body.todoItem,
      createdAt: currentDate,
      updatedAt: currentDate,
    });

    // Send a success response
    res.status(200).json({
      msg: "Uploaded info successfully",
      todo,
    });
  } catch (error) {
    // Handle any potential errors
    console.error("Error creating todo:", error);
    res.status(500).json({
      msg: "An error occurred while creating the todo",
      error: error.message,
    });
  }
});

router.get("/get", (req, res) => {
  Todo.find()
    .then((result) => res.json(result))
    .catch((err) => res.json(err));
});

router.delete("/delete/:_id", async (req, res) => {
  const todoId = req.params._id;

  try {
    // Attempt to find and delete the todo item by ID in the database
    const deletedTodo = await Todo.findByIdAndDelete(todoId);

    if (deletedTodo) {
      // If the item was found and deleted, send a success response
      res.status(200).json({ message: "Todo deleted successfully" });
    } else {
      // If no item was found with that ID, return a 404 response
      res.status(404).json({ message: "Todo not found" });
    }
  } catch (error) {
    // Handle any potential errors
    console.error("Error deleting todo:", error);
    res.status(500).json({
      message: "An error occurred while deleting the todo",
      error: error.message,
    });
  }
});

module.exports = router;
