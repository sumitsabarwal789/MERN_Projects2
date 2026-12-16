import { useContext, useState } from "react";
import axios from "axios";
import { UserContext } from "../../context/contexts";
import { FiAlertCircle } from "react-icons/fi";

const Update = () => {
  const { url, firstName, lastName } = useContext(UserContext);
  const [formData, setFormData] = useState({
    firstName: firstName || "",
    lastName: lastName || "",
    oldPassword: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // When the user's name arrives (or changes) in context, copy it into the form.
  // Done during render rather than in an effect, which avoids an extra render pass.
  const [prevNames, setPrevNames] = useState({ firstName, lastName });
  if (prevNames.firstName !== firstName || prevNames.lastName !== lastName) {
    setPrevNames({ firstName, lastName });
    if (firstName || lastName) {
      setFormData((prev) => ({
        ...prev,
        firstName: firstName || "",
        lastName: lastName || "",
      }));
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("jwtToken");

      if (!token) {
        setError("You must be logged in to update your profile.");
        setLoading(false);
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };

      const payload = {};
      if (formData.firstName) payload.firstName = formData.firstName;
      if (formData.lastName) payload.lastName = formData.lastName;
      if (formData.oldPassword && formData.password) {
        payload.oldPassword = formData.oldPassword;
        payload.password = formData.password;
      }

      console.log("Sending update with payload:", payload);

      const response = await axios.post(
        `${url}/api/user/update`,
        payload,
        config
      );

      setMessage(response.data.msg || "Profile updated successfully!");

      setFormData({
        ...formData,
        oldPassword: "",
        password: "",
      });

      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      console.error("Update error:", err);
      setError(
        err.response?.data?.msg || "Failed to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="bg-gray-900 h-full flex space-x-10 justify-center lg:justify-between">
        <div className="min-w-[690px] hidden lg:block">
          <img src="/image1.png" className="h-full" alt="DocBook" />
        </div>

        <div className="max-w-7xl pb-16 pt-20 rounded-xl shadow-md pr-10 lg:pr-32 lg:mx-auto">
          <h1 className="text-4xl font-bold text-center my-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400">
            Update User Details
          </h1>

          {message && <p className="text-green-600 mb-4">{message}</p>}
          {error && <p className="text-red-600 mb-4">{error}</p>}

          <form
            onSubmit={handleSubmit}
            className="space-y-4 border-[6px] rounded-xl p-8 border-green-600 text-base"
          >
            <h3 className="text-neutral-400 flex">
              <span className="flex font-bold">
                Note{" "}
                <FiAlertCircle className="h-4 w-4 text-neutral-400 mx-1 mt-[5px]" />
              </span>
              : You can update one detail or all user details together
            </h3>
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First Name"
                className="w-full p-2 border rounded bg-gray-800 text-white border-gray-600 focus:border-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last Name"
                className="w-full p-2 border rounded bg-gray-800 text-white border-gray-600 focus:border-green-500 focus:outline-none"
              />
            </div>

            <h3 className="text-lg font-medium pt-4 text-neutral-400">
              Change Password
            </h3>
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Current Password
              </label>
              <input
                type="password"
                name="oldPassword"
                value={formData.oldPassword}
                onChange={handleChange}
                placeholder="Current Password"
                className="w-full p-2 border rounded bg-gray-800 text-white border-gray-600 focus:border-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                New Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="New Password"
                className="w-full p-2 border rounded bg-gray-800 text-white border-gray-600 focus:border-green-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 rounded transition mt-6 ${
                loading
                  ? "bg-slate-600 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 hover:scale-105"
              } text-white`}
            >
              {loading ? "Updating..." : "Update Profile"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default Update;
