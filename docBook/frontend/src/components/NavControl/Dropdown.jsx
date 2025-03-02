import React, { useState, useEffect, useRef, useContext } from "react";
import { NavLink } from "react-router";
import { IoMdContact } from "react-icons/io";
import SearchBar from "./SearchBar";
import { UserContext } from "../../context/UserContext";

function DropdownMenu() {
  const { email, firstName, lastName } = useContext(UserContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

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
    setDropdownOpen(false);
    window.location.reload(); // Refresh the page to clear state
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
        <IoMdContact className="w-8 h-8 rounded-full fill-green-500" />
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
            <p className="px-4 py-2 text-sm text-red-500">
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
                to="/settings"
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
              >
                Settings
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/signup"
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
              className="block px-4 py-2 text-sm text-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
            >
              Logout
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}

export default DropdownMenu;
