import axios from "axios";
import React, { useState, useEffect } from "react";

function Card({ refreshData }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:3000/api/v1/getDetails")
      .then((response) => setItems(response.data))
      .catch((err) => console.log("Error while fetching the details:", err));
  }, [refreshData]);

  const handleDelete = (id) => {
    axios
      .delete(`http://localhost:3000/api/v1/delete/${id}`)
      .then(() =>
        setItems((prevItems) =>
          prevItems.filter((contacts) => contacts._id !== id)
        )
      )
      .catch((err) => console.log("Error while deleting user contact", err));
  };

  return (
    <>
      <h1 className="text-white text-3xl text-center py-5">Contacts</h1>
      {items.length > 0 ? (
        items.map((item, index) => (
          <section className="py-10 md:px-32 px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3  md:gap-6 ">
            <a
              key={index}
              href="#"
              className="block max-w-sm p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700 mb-5"
            >
              <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {item.firstName || "Name not available"} {item.lastName}
              </h5>
              <p className="font-normal text-gray-500 dark:text-gray-400">
                {item.number || "No number provided."}
              </p>

              <p className="font-normal text-gray-500 dark:text-gray-400">
                Company : {item.company}
              </p>
              <p className="font-normal text-gray-500 dark:text-gray-400">
                Email : {item.email}
              </p>

              <button
                className="text-white bg-red-500 text-xs mt-4 px-3 py-2 rounded-lg"
                onClick={() => handleDelete(item._id)}
              >
                Delete
              </button>
            </a>
          </section>
        ))
      ) : (
        <p className="text-gray-400 pl-4 md:pl-10 text-3xl pb-96">
          No contacts available
        </p>
      )}
    </>
  );
}

export default Card;
