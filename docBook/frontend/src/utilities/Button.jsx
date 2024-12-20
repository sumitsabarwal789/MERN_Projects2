import React from "react";

function Button() {
  return (
    <button
      className="w-full p-2 mt-4 text-white bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      type="submit"
    >
      Sign Up
    </button>
  );
}

export default Button;
