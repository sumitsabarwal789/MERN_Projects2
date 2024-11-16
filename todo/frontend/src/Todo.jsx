import React, { useState } from "react";
import { FaCircleDot } from "react-icons/fa6";
import axios from "axios";
import TodoItems from "./TodoItems";

function Todo() {
  const [addTodo, setAddTodo] = useState("");
  const [refreshTodos, setRefreshTodos] = useState(false); // Trigger refresh on TodoItems

  const sendDataToServer = async () => {
    if (!addTodo.trim()) {
      console.error("Todo cannot be empty");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/api/todo", {
        todoItem: addTodo, // Adjust to match server's expected key
      });

      console.log("Response from server:", response.data);

      setAddTodo(""); // Clear input after submission
      setRefreshTodos((prev) => !prev); // Toggle refresh state
    } catch (error) {
      if (error.response) {
        console.error(
          "Error sending data:",
          error.response.status,
          error.response.data
        );
      } else if (error.request) {
        console.error("No response received:", error.request);
      } else {
        console.error("Error:", error.message);
      }
    }
  };

  return (
    <>
      <div className="flex justify-center mt-10 space-x-4">
        <input
          value={addTodo} // Bind input to state
          onChange={(e) => setAddTodo(e.target.value)}
          className="border border-black rounded-lg w-96 py-1 text-center"
          type="text"
          placeholder="Enter your text"
        />
        <button
          className="bg-green-600 text-white px-3 py-1 rounded-lg"
          onClick={sendDataToServer}
        >
          Submit
        </button>
      </div>

      <div>
        <TodoItems refreshTodos={refreshTodos} />
      </div>
    </>
  );
}

export default Todo;
