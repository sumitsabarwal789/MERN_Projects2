import { useContext, useState } from "react";
import axios from "axios";
import { UserContext } from "../../context/UserContext";

const Settings = () => {
  const { url } = useContext(UserContext);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    oldPassword: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("token"); // Assuming token is stored in localStorage
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = await axios.post(
        `${url}/api/user/update`,
        formData,
        config
      );

      setMessage(response.data.msg);
      setFormData({
        firstName: "",
        lastName: "",
        oldPassword: "",
        password: "",
      });
    } catch (err) {
      setError(err.response?.data?.msg || "Something went wrong");
    }
  };

  return (
    <>
      <section className="bg-gray-900 h-screen">
        <div className="max-w-md mx-auto pt-40 p-6 rounded-lg shadow-md ">
          <h2 className="text-xl font-semibold mb-4 text-neutral-400">
            Update Profile
          </h2>

          {message && <p className="text-green-600">{message}</p>}
          {error && <p className="text-red-600">{error}</p>}

          <form
            onSubmit={handleSubmit}
            className="space-y-4 border-[5px] rounded-xl p-10 border-green-600"
          >
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="First Name"
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Last Name"
              className="w-full p-2 border rounded"
            />

            <h3 className="text-lg font-medium mt-4">Change Password</h3>
            <input
              type="password"
              name="oldPassword"
              value={formData.oldPassword}
              onChange={handleChange}
              placeholder="Old Password"
              className="w-full p-2 border rounded"
            />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="New Password"
              className="w-full p-2 border rounded"
            />

            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
            >
              Update Profile
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default Settings;
