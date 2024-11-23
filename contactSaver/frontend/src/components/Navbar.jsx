import axios from "axios";
import React, { useState } from "react";
import { IoMdContact } from "react-icons/io";

function Navbar() {
  const [query, setQuery] = useState(""); // State to manage search input
  const [results, setResults] = useState([]); // State to store search results
  const [hasSearched, setHasSearched] = useState(false); // Track if search was initiated

  // Search function
  const searchData = async () => {
    if (!query.trim()) {
      console.error("Search query is empty.");
      return;
    }
    setHasSearched(true); // Mark that search was performed
    try {
      const response = await axios.get(`http://localhost:3000/api/v1/search`, {
        params: { firstName: query }, // Pass query as a parameter
      });
      console.log("Search Results:", response.data);
      setResults(response.data); // Store the results in state
    } catch (error) {
      console.error("Error during search:", error.message);
      setResults([]); // Reset results on error
    }
  };

  return (
    <>
      <nav className="bg-white border-gray-200 dark:bg-gray-950 ">
        <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto md:p-4 px-2 py-4">
          <a
            href="#"
            className="flex items-center space-x-3 rtl:space-x-reverse"
          >
            <IoMdContact className="h-8 w-8 text-blue-500" />
            <span className="self-center text-2xl font-semibold whitespace-nowrap dark:text-white hidden md:block">
              ContactHub
            </span>
          </a>
          <div className="flex md:order-2">
            <div className="relative md:block">
              <input
                type="text"
                id="search-navbar"
                className="block w-full p-2 ps-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                placeholder="Search..."
                value={query} // Bind input to state
                onChange={(e) => setQuery(e.target.value)} // Update state on input change
                aria-label="Search for a contact by first name"
              />
              <button
                type="button"
                onClick={searchData} // Trigger search on button click
                className="absolute inset-y-0 end-0 px-4 py-2 text-white bg-blue-700 rounded-lg"
                aria-label="Search button"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </nav>
      {/* Render search results */}
      <div className="p-4">
        {hasSearched && results.length > 0 && (
          <ul>
            <h2 className="text-xl font-semibold dark:text-white">
              Search Results:
            </h2>
            {results.map((item, index) => (
              <section key={index} className="flex justify-center my-5">
                <a
                  href="#"
                  className="block max-w-sm p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700"
                >
                  <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    {item.firstName} {item.lastName}
                  </h5>
                  <p className="font-normal text-gray-700 dark:text-gray-400">
                    {item.number}
                  </p>
                  <p className="font-normal text-gray-700 dark:text-gray-400">
                    Company: {item.company}
                  </p>
                  <p className="font-normal text-gray-700 dark:text-gray-400">
                    Email : {item.email}
                  </p>
                </a>
              </section>
            ))}
          </ul>
        )}
        {hasSearched && results.length === 0 && (
          <p className="dark:text-gray-400 lg:text-3xl pt-2">
            No results found
          </p>
        )}
      </div>
    </>
  );
}

export default Navbar;
