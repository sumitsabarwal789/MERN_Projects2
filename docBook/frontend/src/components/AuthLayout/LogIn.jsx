import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import Loader from "../../utilities/Loader";

function Login() {
  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);

  const [token, setToken] = useState(localStorage.getItem("jwtToken") || null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const sendDataToServer = async (e) => {
    e.preventDefault();
    setLoading(true); // Show loader when request starts
    try {
      const response = await axios.post(
        "http://localhost:3000/api/user/signIn", // Ensure this endpoint is correct
        userData
      );

      const { token } = response.data;

      // Save the token to local storage
      localStorage.setItem("jwtToken", token);
      setToken(token);

      setShowAlert(true);
      setTimeout(() => {
        navigate("/");
      }, 2000);

      setTimeout(() => {
        window.location.reload();
      }, 3000);

      // Clear the form and error state
      setUserData({ email: "", password: "" });
      setError("");
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false); // Hide loader when request completes
    }
  };

  return (
    <>
      <section className="pt-20 bg-gray-900 flex h-screen w-screen justify-center">
        <div className="flex justify-start items-start h-full w-full md:mt-8 md:ml-20 pb-20">
          <div className="grid gap-4">
            <section
              id="back-div"
              className="bg-gradient-to-r to-[#28783C] from-green-500 rounded-3xl"
            >
              <div className="border-8 border-transparent rounded-xl bg-white dark:bg-gray-900 shadow-xl p-8 m-2">
                <h1 className="text-3xl font-bold text-center cursor-default dark:text-gray-300 text-gray-900">
                  Sign In
                </h1>
                <form className="space-y-6" onSubmit={sendDataToServer}>
                  <div>
                    <label
                      htmlFor="email"
                      className="block mb-2 text-md dark:text-gray-300"
                    >
                      Email
                    </label>
                    <input
                      className="border p-2 text-sm shadow-md dark:text-gray-300 dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300"
                      name="email"
                      onChange={handleInputChange}
                      value={userData.email}
                      required
                      placeholder="Enter your email"
                      type="email"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-md dark:text-gray-300">
                      Password
                    </label>
                    <input
                      className="border p-2 text-sm shadow-md dark:text-gray-300 dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300"
                      name="password"
                      onChange={handleInputChange}
                      value={userData.password}
                      required
                      placeholder="Enter your password"
                      type="password"
                    />
                  </div>
                  {error && (
                    <p className="text-red-500 text-sm mt-2">{error}</p>
                  )}
                  <button
                    className="w-full p-2 mt-4 text-white bg-gradient-to-r to-[#28783C] from-green-500 rounded-lg hover:scale-105 transition transform duration-300 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? <Loader /> : "Sign In"}
                  </button>
                </form>
                {showAlert && (
                  <div className="mt-4 text-green-600 text-sm">
                    Login successful! Redirecting...
                  </div>
                )}
                <div className="flex flex-col mt-4 text-sm text-center dark:text-gray-300">
                  <p>
                    Create a new account?{" "}
                    <a
                      href="/SignUp"
                      className="text-blue-400 transition hover:underline"
                    >
                      Sign Up
                    </a>
                  </p>
                </div>
                <div className="mt-4 text-center text-sm text-gray-500">
                  <p>
                    By signing in, you agree to our{" "}
                    <a
                      href="#"
                      className="text-blue-400 transition hover:underline"
                    >
                      Terms
                    </a>{" "}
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
          <h1 className="text-white text-7xl hidden lg:block text-center md:mt-40 sm:mx-20 md:mr-28 lg:mr-48">
            Login to{" "}
            <span className="bg-gradient-to-r to-[#28783C] from-green-500 bg-clip-text text-transparent">
              DocBook
            </span>
          </h1>
        </div>
      </section>
    </>
  );
}

export default Login;
