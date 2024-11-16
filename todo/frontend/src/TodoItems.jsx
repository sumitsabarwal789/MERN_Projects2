import axios from "axios";
import React, { useEffect, useState } from "react";
import { RxDotFilled } from "react-icons/rx";
import { TiTick } from "react-icons/ti";

function TodoItems({ refreshTodos }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [doneStates, setDoneStates] = useState({}); // Track the done state per todo item

  useEffect(() => {
    setLoading(true); // Reset loading state on refresh
    axios
      .get("http://localhost:3000/api/get")
      .then((result) => {
        setTodos(result.data);
        setError(null);
      })
      .catch(() => setError("Failed to load todos. Please try again."))
      .finally(() => setLoading(false));
  }, [refreshTodos]);

  const handleDelete = (id) => {
    axios
      .delete(`http://localhost:3000/api/delete/${id}`)
      .then(() => {
        setTodos((prevTodos) => prevTodos.filter((todo) => todo._id !== id));
        setError(null);
      })
      .catch(() => setError("Failed to delete todo. Please try again."));
  };

  const toggleDone = (id) => {
    setDoneStates((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="grid grid-cols-3 gap-5 items-center mt-10 content-center text-center">
      {loading ? (
        <p>Loading todos...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : todos.length === 0 ? (
        <p>No todos available</p>
      ) : (
        todos.map((todo, index) => (
          <div
            key={todo._id || index} // Use _id or fallback to index
            className="flex justify-center items-start w-full space-x-4"
          >
            <div className="border border-black rounded-lg w-96 flex justify-between items-center">
              <section className="flex items-center">
                <button onClick={() => toggleDone(todo._id)}>
                  {doneStates[todo._id] ? (
                    <TiTick className="px-1 text-3xl text-green-500" />
                  ) : (
                    <RxDotFilled className="px-1 text-3xl text-gray-500" />
                  )}
                </button>
                <p className="pl-1 pt-[0.15rem]">{todo.todoItem}</p>
              </section>
              <section className="pl-4 text-xs flex">
                <button
                  onClick={() => handleDelete(todo._id)}
                  className="bg-red-600 text-white px-3 py-1 rounded-lg"
                >
                  Delete
                </button>
              </section>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default TodoItems;
