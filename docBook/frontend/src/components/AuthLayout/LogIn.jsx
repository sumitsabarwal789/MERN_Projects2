import React, { useContext, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Loader } from "lucide-react";
import { UserContext } from "../../context/UserContext";

function Login() {
  const { url } = useContext(UserContext);
  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const sendDataToServer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${url}/api/user/signIn`, userData);

      const { token } = response.data;

      localStorage.setItem("jwtToken", token);

      setShowAlert(true);
      setTimeout(() => navigate("/"), 100);
      setTimeout(() => window.location.reload(), 200);
      setUserData({ email: "", password: "" });
      setError("");
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="pt-20 bg-gray-900 flex h-screen w-screen justify-center">
        <div className="flex justify-center items-center h-full w-full  pb-20 mx-6 md:mx-0">
          <div className="grid gap-4">
            <section
              id="back-div"
              className="bg-gradient-to-r to-[#28783C] from-green-500 rounded-3xl"
            >
              <div className="border-8 border-transparent rounded-xl bg-white dark:bg-gray-900 shadow-xl p-8 m-2">
                <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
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
                      className="border p-2 text-sm shadow-md dark:text-black dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500"
                      name="email"
                      onChange={handleInputChange}
                      value={userData.email}
                      required
                      placeholder="Enter your email"
                      type="email"
                    />
                  </div>

                  <div className="relative">
                    <label className="block mb-2 text-md dark:text-gray-300">
                      Password
                    </label>
                    <input
                      className="border p-2 text-sm shadow-md dark:text-black dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500"
                      name="password"
                      onChange={handleInputChange}
                      value={userData.password}
                      required
                      placeholder="Enter your password"
                      type={showPassword ? "text" : "password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-10 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>

                  {error && (
                    <p className="text-red-500 text-sm mt-2">{error}</p>
                  )}

                  <button
                    className={`w-full p-2 mt-4 text-white bg-gradient-to-r from-green-500 to-[#28783C] rounded-lg 
              transition-transform duration-300 shadow-lg flex items-center justify-center 
              ${loading ? "opacity-50 cursor-not-allowed" : "hover:scale-105"}`}
                    type="submit"
                    disabled={loading}
                    aria-busy={loading}
                  >
                    {loading ? (
                      <Loader className="animate-spin w-5 h-5" />
                    ) : (
                      "Sign In"
                    )}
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
                    <a href="/SignUp" className="text-blue-400 hover:underline">
                      Sign Up
                    </a>
                  </p>
                </div>

                <div className="mt-4 text-center text-sm text-gray-500">
                  <p>
                    By signing in, you agree to our{" "}
                    <a href="#" className="text-blue-400 hover:underline">
                      Terms
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-blue-400 hover:underline">
                      Privacy Policy
                    </a>
                    .
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="logo hidden lg:block">
          <h1 className="text-7xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50  md:mt-40 sm:mx-20 md:mr-28 lg:mr-48">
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
