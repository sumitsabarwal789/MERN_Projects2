import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router";
import Accordion from "./Accordian";
import Error from "../../utilities/Error";
import ThankYou from "../thankyou/ThankYou";

export default function Doctors() {
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedTimings, setSelectedTimings] = useState({});
  const [hospitalDoctor, setHospitalDoctor] = useState("");
  const { hospitalName } = location.state || {};

  useEffect(() => {
    if (hospitalName) {
      setHospitalDoctor(hospitalName);
    }
  }, [hospitalName]);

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
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setUser(response.data); // Set user details after successful login
      } catch (error) {
        setError(error.response?.data?.message || "");
      }
    };
    fetchUserDetails();
  }, []);

  // Fetch doctors data on component mount
  useEffect(() => {
    const getDataFromServer = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/doctors");
        setData(response.data); // Set doctor data
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load doctors data.");
      }
    };
    getDataFromServer();
  }, []);

  // Handle timing selection for each doctor
  const handleSelectTiming = (doctorId, time) => {
    setSelectedTimings((prevTimings) => ({
      ...prevTimings,
      [doctorId]: time, // Store the selected time for this specific doctor
    }));
  };
  return (
    <div className="text-white p-5 px-10 pt-20 bg-gray-900 ">
      <h2 className="text-3xl font-bold mb-4">
        List of available doctors in {hospitalName}:
      </h2>
      {error && <p className="text-red-500 font-semibold">{error}</p>}
      {data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(data[hospitalDoctor]) ? (
            data[hospitalDoctor].map((hospital) => (
              <div
                key={hospital.id}
                className="max-w-sm bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 shadow-lg shadow-gray-500"
              >
                <img
                  className="rounded-t-lg w-full h-40 object-cover"
                  src={"/image1.png"}
                  alt={hospital.name}
                />
                <div className="p-5">
                  <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    {hospital.name}
                  </h5>
                  <p className="mb-3 font-bold text-gray-700 dark:text-gray-400">
                    {hospital.specialization}
                  </p>
                  <p className="mb-3 font-bold text-gray-700 dark:text-gray-400">
                    <span>Fee : </span> &#8377; {hospital.fee}
                  </p>
                  <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
                    Qualification: {hospital.qualification}
                  </p>

                  <Accordion onFormSubmit={setIsSubmitted} />

                  {/* Timing Selection */}
                  <p className="mb-3 font-normal text-gray-700 dark:text-gray-400 flex items-center">
                    Timings:
                    {hospital.timings?.map((time, idx) => (
                      <span
                        key={idx}
                        onClick={() => handleSelectTiming(hospital.id, time)} // Only update this doctor
                        className={`border border-white mx-1 p-1 text-sm rounded cursor-pointer transition 
                          ${
                            selectedTimings[hospital.id] === time
                              ? "bg-green-600 text-white"
                              : "hover:bg-green-600"
                          }`}
                      >
                        {time}
                      </span>
                    ))}
                  </p>

                  {/* Book Appointment Button */}
                  {user ? (
                    <button
                      className={`inline-flex items-center px-3 py-2 text-sm font-medium text-center rounded-lg focus:ring-4 focus:outline-none ${
                        selectedTimings[hospital.id] && isSubmitted // Check if a timing is selected for this doctor
                          ? "bg-green-600 hover:bg-green-800 text-white"
                          : "bg-gray-500 cursor-not-allowed"
                      }`}
                      disabled={!selectedTimings[hospital.id] || !isSubmitted}
                      onClick={() => {
                        navigate("/payment", {
                          state: { amount: hospital.fee },
                        });
                      }}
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
                    </button>
                  ) : (
                    <p className="text-red-500 font-semibold mt-2">
                      Please log in to book an appointment.
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="md:w-[25rem] lg:w-[40rem]">
              <Error />
            </p>
          )}
        </div>
      ) : (
        <p className="text-xl">Loading data...</p>
      )}
    </div>
  );
}
