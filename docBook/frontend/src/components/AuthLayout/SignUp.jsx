import { useContext } from "react";
import { useState } from "react";
import axios from "axios";
import { NavLink, useNavigate } from "react-router";
import { GreenAlert } from "../../utilities/Alert";
import { Eye, EyeOff, Loader } from "lucide-react";
import { UserContext } from "../../context/contexts";

function SignUp() {
  const { url } = useContext(UserContext);
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    password: "",
    email: "",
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
      const response = await axios.post(`${url}/api/user/signUp`, userData);
      console.log("Response from server:", response.data);

      setShowAlert(true);
      setTimeout(() => {
        navigate("/SignIn");
      }, 3000);

      setUserData({
        firstName: "",
        lastName: "",
        password: "",
        email: "",
      });
      setError("");
    } catch (error) {
      console.error("Error sending data to the server:", error);

      setError(error.response?.data?.message || "User already exists!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="py-40 lg:py-20 bg-gray-900 flex h-full ">
        <div className="flex justify-center items-center h-full w-full  pb-20">
          <div className="grid gap-4 mx-6 md:mx-0">
            <section
              id="back-div"
              className="bg-gradient-to-r to-[#28783C] from-green-500 rounded-3xl"
            >
              <div className="border-8 border-transparent rounded-xl bg-white dark:bg-gray-900 shadow-xl p-8 m-2">
                <h1 className="text-3xl cursor-default font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400">
                  Sign Up
                </h1>
                <form className="space-y-6 mb-5" onSubmit={sendDataToServer}>
                  <div className="flex space-x-5 pt-8">
                    <div>
                      <label className="block mb-2 text-md dark:text-gray-300">
                        First Name
                      </label>
                      <input
                        className="border p-2 shadow-md dark:text-black dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 text-sm"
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
                        className="border p-2 shadow-md dark:text-black dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 text-sm"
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
                      className="border p-2 text-sm shadow-md  dark:text-black dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300"
                      name="email"
                      onChange={handleInputChange}
                      value={userData.email}
                      required
                      placeholder=" "
                      type="email"
                    />
                  </div>
                  <div className="relative">
                    <label className="block mb-2 text-md dark:text-gray-300">
                      Password
                    </label>
                    <input
                      className="border p-2 text-sm shadow-md dark:text-black dark:border-gray-700 border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300"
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
                      className="absolute right-3 top-9 text-gray-500 hover:text-gray-700 mt-[6px]"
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
                      "Sign Up"
                    )}
                  </button>
                </form>
                {showAlert && (
                  <GreenAlert
                    successText="Signup successful! Welcome to our platform."
                    onClose={() => setShowAlert(false)}
                  />
                )}
                <div className="flex flex-col mt-4 text-sm text-center dark:text-gray-300">
                  <p>
                    Already have an account?
                    <NavLink
                      to={"/SignIn"}
                      className="text-blue-400 transition hover:underline"
                    >
                      {" "}
                      Log In
                    </NavLink>
                  </p>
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
        <div className="logo mt-40 mr-40 hidden lg:block">
          <h1 className="text-7xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400">
            Sign Up to{" "}
            <span className="bg-gradient-to-r to-[#28783C] from-green-500 bg-clip-text text-transparent">
              DocBook
            </span>{" "}
          </h1>
        </div>
      </section>
    </>
  );
}

export default SignUp;
