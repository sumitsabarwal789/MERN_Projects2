import React, { useState } from "react";
import axios from "axios";

const Form = () => {
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    password: "",
    email: "",
  });
  const [error, setError] = useState(""); // Manage error state

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const sendDataToServer = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:3000/api/signUp",
        userData
      );
      console.log("Response from server:", response.data);

      // Clear the form and error state on success
      setUserData({
        firstName: "",
        lastName: "",
        password: "",
        email: "",
      });
      setError(""); // Clear error on successful response
    } catch (error) {
      console.error("Error sending data to the server:", error);

      // Extract the error message from the server's response
      setError(error.response?.data?.message || "User already exists!");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-sm">
        <form className="flex flex-col gap-4" onSubmit={sendDataToServer}>
          <p className="text-2xl font-semibold text-blue-600 relative flex items-center px-6">
            Register
            <span className="absolute left-0 w-4 h-4 rounded-full bg-blue-600"></span>
            <span className="absolute left-0 w-4 h-4 rounded-full bg-blue-600 animate-ping"></span>
          </p>
          <p className="text-gray-600 text-sm">
            Signup now and get full access to our app.
          </p>
          {error && (
            <p className="text-red-600 text-sm bg-red-100 p-2 rounded-lg">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <label className="relative w-full">
              <input
                name="firstName"
                onChange={handleInputChange}
                value={userData.firstName}
                required
                placeholder=" "
                type="text"
                className="peer w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <span className="absolute left-2 top-2 text-gray-400 text-sm transform transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-gray-400 peer-focus:top-[-8px] peer-focus:text-blue-600 peer-focus:text-xs">
                Firstname
              </span>
            </label>
            <label className="relative w-full">
              <input
                name="lastName"
                onChange={handleInputChange}
                value={userData.lastName}
                required
                placeholder=" "
                type="text"
                className="peer w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <span className="absolute left-2 top-2 text-gray-400 text-sm transform transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-gray-400 peer-focus:top-[-8px] peer-focus:text-blue-600 peer-focus:text-xs">
                Lastname
              </span>
            </label>
          </div>
          <label className="relative">
            <input
              name="email"
              onChange={handleInputChange}
              value={userData.email}
              required
              placeholder=" "
              type="email"
              className="peer w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            />
            <span className="absolute left-2 top-2 text-gray-400 text-sm transform transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-gray-400 peer-focus:top-[-8px] peer-focus:text-blue-600 peer-focus:text-xs">
              Email
            </span>
          </label>
          <label className="relative">
            <input
              name="password"
              onChange={handleInputChange}
              value={userData.password}
              required
              placeholder=" "
              type="password"
              className="peer w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            />
            <span className="absolute left-2 top-2 text-gray-400 text-sm transform transition-all peer-placeholder-shown:top-2 peer-placeholder-shown:text-gray-400 peer-focus:top-[-8px] peer-focus:text-blue-600 peer-focus:text-xs">
              Password
            </span>
          </label>
          <button
            type="submit"
            className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Submit
          </button>
          <p className="text-center text-gray-600 text-sm">
            Already have an account?{" "}
            <a href="#" className="text-blue-600 hover:underline">
              Signin
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Form;
