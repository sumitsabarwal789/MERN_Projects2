import React, { useState, useEffect, useRef, useContext } from "react";
import { NavLink, useNavigate } from "react-router";
import { IoMdContact } from "react-icons/io";
import SearchBar from "./SearchBar";
import { UserContext } from "../../context/UserContext";

function DropdownMenu() {
  const { email, firstName, lastName } = useContext(UserContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  useEffect(() => {
    if (isLoggingOut) {
      // Clear any application cache or session data
      localStorage.removeItem("jwtToken");
      sessionStorage.removeItem("jwtToken");

      // Also clear any other app-specific storage that might be used
      try {
        // Clear Zustand store caches if any persist
        const localStorageKeys = Object.keys(localStorage);
        const sessionStorageKeys = Object.keys(sessionStorage);

        // Clear any app-related localStorage items
        localStorageKeys.forEach((key) => {
          if (
            key.includes("docBook") ||
            key.includes("hospital") ||
            key.includes("doctor")
          ) {
            localStorage.removeItem(key);
          }
        });

        // Clear any app-related sessionStorage items
        sessionStorageKeys.forEach((key) => {
          if (
            key.includes("docBook") ||
            key.includes("hospital") ||
            key.includes("doctor")
          ) {
            sessionStorage.removeItem(key);
          }
        });
      } catch (error) {
        console.error("Error clearing storage:", error);
      }

      // Force a hard refresh to ensure context is completely reset
      window.location.href = "/";
    }
  }, [isLoggingOut]);

  const handleLogout = () => {
    // Set logging out state to trigger the cleanup effect
    setDropdownOpen(false);
    setIsLoggingOut(true);
  };

  return (
    <section
      className="relative flex items-center md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse"
      ref={dropdownRef}
    >
      <SearchBar />
      <button
        type="button"
        onClick={toggleDropdown}
        className="flex text-sm bg-gray-800 rounded-full md:me-0 focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
        aria-haspopup="true"
        aria-expanded={dropdownOpen}
      >
        <span className="sr-only">Open user menu</span>
        {email ? (
          <IoMdContact className="w-8 h-8 rounded-full fill-green-500" />
        ) : (
          <IoMdContact className="w-8 h-8 rounded-full fill-red-500" />
        )}
      </button>

      {dropdownOpen && (
        <div
          className="absolute top-12 right-0 z-50 w-48 text-base list-none bg-white divide-y divide-gray-100 rounded-lg shadow dark:bg-gray-700 dark:divide-gray-600"
          id="user-dropdown"
        >
          {email ? (
            <div className="px-4 py-3">
              <span className="block text-sm text-gray-900 dark:text-white">
                {firstName} {lastName}
              </span>
              <span className="block text-sm text-gray-500 truncate dark:text-gray-400">
                {email}
              </span>
            </div>
          ) : (
            <p className="px-4 py-2 text-sm text-red-500">Please Login.</p>
          )}
          <ul className="py-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
            <li>
              <NavLink
                to="/search"
                className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition"
              >
                🔍 Search
              </NavLink>
            </li>
            <li>
              <button
                disabled={!email}
                onClick={() => navigate("/settings")}
                className={`block w-full px-4 py-2 text-sm font-medium rounded-md transition ${
                  !email
                    ? "text-gray-400 bg-gray-100 dark:bg-gray-700 cursor-not-allowed opacity-50"
                    : "text-white bg-gray-600 hover:bg-gray-700 dark:bg-gray-500 dark:hover:bg-gray-600"
                }`}
              >
                ⚙️ Settings
              </button>
            </li>
            <li>
              <button
                disabled={email}
                onClick={() => navigate("/signup")}
                className={`block w-full px-4 py-2 text-sm font-medium rounded-md transition ${
                  email
                    ? "text-gray-400 bg-gray-100 dark:bg-gray-700 cursor-not-allowed opacity-50"
                    : "text-white bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600"
                }`}
              >
                ✨ Sign Up
              </button>
            </li>
            <li>
              <button
                disabled={!email || isLoggingOut}
                onClick={handleLogout}
                className={`block w-full px-4 py-2 text-sm font-medium rounded-md transition ${
                  !email || isLoggingOut
                    ? "text-gray-400 bg-gray-100 dark:bg-gray-700 cursor-not-allowed opacity-50"
                    : "text-white bg-gray-600 hover:bg-gray-700 dark:bg-gray-500 dark:hover:bg-gray-600 hover:text-red-500"
                }`}
              >
                {isLoggingOut ? "Logging out..." : "🚪 Logout"}
              </button>
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}

export default DropdownMenu;
