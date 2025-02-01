import React, { useState, useEffect } from "react";
import axios from "axios";
import { NavLink } from "react-router";
import { FaLocationDot } from "react-icons/fa6";

export default function Doctors() {
  const [data, setData] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  // Function to fetch user details
  useEffect(() => {
    const fetchUserDetails = async () => {
      const token = localStorage.getItem("jwtToken");

      if (!token) {
        setError("No user available. Please log in.");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:3000/api/user/users",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to fetch user details."
        );
      }
    };

    fetchUserDetails();
  }, []); // Runs once on component mount

  const getDataFromServer = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/doctors");
      setData(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getDataFromServer();
  }, []);

  return (
    <div className="text-white p-5 px-10 pt-20 bg-gray-900">
      <h2 className="text-3xl font-bold mb-4">
        List of available doctors in Woodland Hospital:
      </h2>
      {data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(data.woodland) ? (
            data.woodland.map((hospital, index) => (
              <div
                key={index}
                className="max-w-sm bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 shadow-lg shadow-gray-500"
              >
                <a href="#">
                  <img
                    className="rounded-t-lg w-full h-40 object-cover"
                    src="./image1.png"
                    alt={`${hospital.name}`}
                  />
                </a>
                <div className="p-5">
                  <a href="#">
                    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                      {hospital.name}
                    </h5>
                  </a>
                  <p className="mb-3 font-bold text-gray-700 dark:text-gray-400">
                    {hospital.specialization}
                  </p>
                  <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
                    Qualification: {hospital.qualification}
                  </p>
                  <NavLink
                    className="mb-3 font-normal text-gray-700 dark:text-gray-400 flex"
                    to={hospital.direction}
                  >
                    <FaLocationDot className="mt-1 mr-1" />
                    <span className="underline font-mono">Directions</span>
                  </NavLink>

                  {/* Show Booking Button Only if User is Logged In */}
                  {user ? (
                    <NavLink
                      to={"/book"}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-green-800"
                    >
                      Book an Appointment
                      <svg
                        className="rtl:rotate-180 w-3.5 h-3.5 ms-2"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 14 10"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M1 5h12m0 0L9 1m4 4L9 9"
                        />
                      </svg>
                    </NavLink>
                  ) : (
                    <p className="text-red-500 font-semibold mt-2">
                      Please log in to book an appointment.
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700 p-5">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {data.hospitals?.facility_name}
              </h3>
              <p className="text-gray-700 dark:text-gray-400">
                District: {data.hospitals?.district}
              </p>
            </div>
          )}
        </div>
      ) : (
        <p className="text-xl">Loading data...</p>
      )}
    </div>
  );
}
