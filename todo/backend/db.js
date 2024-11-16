const mongoose = require("mongoose");

// Establish connection to MongoDB using environment variables for security
mongoose
  .connect(
    "mongodb+srv://sumitsabarwal5:Sumit1234@cluster0.56ipt.mongodb.net",
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 20000,
    }
  )
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Define the schema for the Todo model
const userTodo = new mongoose.Schema({
  todoItem: {
    type: String,
    required: true, // Fix the typo: 'required' instead of 'require'
  },
  createdAt: {
    type: Date,
    default: Date.now, // Automatically set the creation time
  },
  updatedAt: {
    type: Date,
    default: Date.now, // Automatically set the update time
  },
});

// Enable Mongoose query debugging for development
mongoose.set("debug", true); // This enables logging of Mongoose queries

// Create the Todo model using the schema
const Todo = mongoose.model("Todo", userTodo);

// Export the Todo model
module.exports = Todo;
