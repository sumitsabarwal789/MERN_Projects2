import React from "react";
import { useState } from "react";
import axios from "axios";
import { NavLink } from "react-router";
function SignUp() {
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
    <>
      <section className="mt-3 bg-gray-900 flex ">
        <div className="flex justify-start items-start h-full w-full md:mt-8 md:ml-20 pb-20">
          <div className="grid gap-4">
            <section
              id="back-div"
              className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl"
            >
              <div className="border-8 border-transparent rounded-xl bg-white dark:bg-gray-900 shadow-xl p-8 m-2">
                <h1 className="text-3xl font-bold text-center cursor-default dark:text-gray-300 text-gray-900">
                  Sign Up
                </h1>
                <form className="space-y-6 " onSubmit={sendDataToServer}>
                  <div className="flex space-x-5  pt-8">
                    <div>
                      <label className="block mb-2 text-md dark:text-gray-300">
                        First Name
                      </label>
                      <input
                        className="border p-2 shadow-md dark:bg-indigo-700 dark:text-gray-300 dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 text-sm"
                        name="firstName"
                        onChange={handleInputChange}
                        value={userData.firstName}
                        required
                        placeholder=" "
                        type="text"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 text-md dark:text-gray-300">
                        Last Name
                      </label>
                      <input
                        className="border p-2 shadow-md dark:bg-indigo-700 dark:text-gray-300 dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 text-sm"
                        name="lastName"
                        onChange={handleInputChange}
                        value={userData.lastName}
                        required
                        placeholder=" "
                        type="text"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block mb-2 text-md dark:text-gray-300"
                    >
                      Email
                    </label>
                    <input
                      className="border p-2 text-sm shadow-md dark:bg-indigo-700 dark:text-gray-300 dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300"
                      name="email"
                      onChange={handleInputChange}
                      value={userData.email}
                      required
                      placeholder=" "
                      type="email"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-md dark:text-gray-300">
                      Password
                    </label>
                    <input
                      className="border p-2 text-sm shadow-md dark:bg-indigo-700 dark:text-gray-300 dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300"
                      name="password"
                      onChange={handleInputChange}
                      value={userData.password}
                      required
                      placeholder=" "
                      type="password"
                    />
                  </div>
                  <NavLink to={"/Verify"}>
                    <button
                      className="w-full p-2 mt-4 text-white bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      type="submit"
                    >
                      Sign Up
                    </button>
                  </NavLink>
                </form>
                <div className="flex flex-col mt-4 text-sm text-center dark:text-gray-300">
                  <p>
                    Already have an account?
                    <a
                      href="#"
                      className="text-blue-400 transition hover:underline"
                    >
                      {" "}
                      Log In
                    </a>
                  </p>
                </div>
                <div
                  id="third-party-auth"
                  className="flex justify-center gap-4 mt-5"
                >
                  <button className="px-2 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg">
                    <img
                      className="w-5 h-5"
                      loading="lazy"
                      src="https://ucarecdn.com/8f25a2ba-bdcf-4ff1-b596-088f330416ef/"
                      alt="Google"
                    />
                  </button>
                  <button className="px-2 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg">
                    <img
                      className="w-5 h-5"
                      loading="lazy"
                      src="https://ucarecdn.com/95eebb9c-85cf-4d12-942f-3c40d7044dc6/"
                      alt="LinkedIn"
                    />
                  </button>
                  <button className="px-2 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg">
                    <img
                      className="w-5 h-5 dark:invert"
                      loading="lazy"
                      src="https://ucarecdn.com/be5b0ffd-85e8-4639-83a6-5162dfa15a16/"
                      alt="GitHub"
                    />
                  </button>
                  <button className="px-2 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg">
                    <img
                      className="w-5 h-5"
                      loading="lazy"
                      src="https://ucarecdn.com/6f56c0f1-c9c0-4d72-b44d-51a79ff38ea9/"
                      alt="Facebook"
                    />
                  </button>
                  <button className="px-2 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg">
                    <img
                      className="w-5 h-5"
                      loading="lazy"
                      src="https://ucarecdn.com/82d7ca0a-c380-44c4-ba24-658723e2ab07/"
                      alt="Twitter"
                    />
                  </button>
                  <button className="px-2 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg">
                    <img
                      className="w-5 h-5"
                      loading="lazy"
                      src="https://ucarecdn.com/3277d952-8e21-4aad-a2b7-d484dad531fb/"
                      alt="Apple"
                    />
                  </button>
                </div>
                <div className="mt-4 text-center text-sm text-gray-500">
                  <p>
                    By signing Up, you agree to our
                    <a
                      href="#"
                      className="text-blue-400 transition hover:underline"
                    >
                      {" "}
                      Terms{" "}
                    </a>
                    and{" "}
                    <a
                      href="#"
                      className="text-blue-400 transition hover:underline"
                    >
                      Privacy Policy
                    </a>
                    .
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
        <div className="logo">
          <h1 className="text-white text-7xl hidden md:block text-center md:mt-28 sm:mx-20 md:mr-28 lg:mr-48">
            Sign Up to{" "}
            <span className="bg-gradient-to-r from-blue-500 to-purple-500  bg-clip-text text-transparent">
              DocBook
            </span>{" "}
          </h1>
        </div>
      </section>
    </>
  );
}

export default SignUp;
