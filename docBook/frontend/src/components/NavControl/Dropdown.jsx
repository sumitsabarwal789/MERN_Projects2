import React, { useState, useEffect, useRef } from "react";
import { NavLink } from "react-router";
import { IoMdContact } from "react-icons/io";
import axios from "axios";
import SearchBar from "./SearchBar";

function DropdownMenu() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchUserDetails = async () => {
      const token = localStorage.getItem("jwtToken");

      if (!token) {
        setError("No user available. Please log in.");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:3000/api/user/users",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to fetch user details."
        );
      }
    };

    fetchUserDetails();
  }, []); // Only runs once on component mount

  const toggleDropdown = () => {
    setDropdownOpen((prev) => !prev);
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setDropdownOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    setUser(null);
    setDropdownOpen(false);
    window.location.reload(); // Reloads the page to reset the app state
  };

  return (
    <>
      <section
        className="relative flex items-center md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse"
        ref={dropdownRef}
      >
        <SearchBar />
        <button
          type="button"
          onClick={toggleDropdown}
          className="flex text-sm bg-gray-800 rounded-full md:me-0 focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
          aria-expanded={dropdownOpen}
        >
          <span className="sr-only">Open user menu</span>
          <IoMdContact className="w-8 h-8 rounded-full fill-green-500" />
        </button>

        {dropdownOpen && (
          <div
            className="absolute top-12 right-0 z-50 w-48 text-base list-none bg-white divide-y divide-gray-100 rounded-lg shadow dark:bg-gray-700 dark:divide-gray-600"
            id="user-dropdown"
          >
            {error && <p className="px-4 py-2 text-sm text-red-500">{error}</p>}
            {user ? (
              <div className="px-4 py-3">
                <span className="block text-sm text-gray-900 dark:text-white">
                  {user.firstName} {user.lastName}
                </span>
                <span className="block text-sm text-gray-500 truncate dark:text-gray-400">
                  {user.email}
                </span>
              </div>
            ) : (
              <p className="px-4 py-2 text-sm text-gray-700">
                No user data available.
              </p>
            )}
            <ul className="py-2" aria-labelledby="user-menu-button">
              <li>
                <NavLink
                  to="/search"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                >
                  Search
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/Settings"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                >
                  Settings
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/SignUp"
                  className={({ isActive }) =>
                    `block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 
                  dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white 
                  ${isActive ? "font-bold" : ""}`
                  }
                >
                  SignUp
                </NavLink>
              </li>
              <li
                onClick={handleLogout}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
              >
                Logout
              </li>
            </ul>
          </div>
        )}
      </section>
    </>
  );
}

export default DropdownMenu;
