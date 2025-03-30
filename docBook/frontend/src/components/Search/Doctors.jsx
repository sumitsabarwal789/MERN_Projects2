import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router";
import Accordion from "./Accordian";
import Error from "../../utilities/Error";
import { useHospitalDoctorStore } from "../store";
import NextThreeDaysPicker from "./Date";
import { UserContext } from "../../context/UserContext";
import Loader from "../../utilities/Loader";

export default function Doctors() {
  const { setDoctorName, selectedTime, setSelectedTime, setDoctorId } =
    useHospitalDoctorStore();
  const { email, url } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hospitalDoctor, setHospitalDoctor] = useState("");
  const { hospitalName } = location.state || {};

  useEffect(() => {
    if (hospitalName) {
      setHospitalDoctor(hospitalName);
    }
  }, [hospitalName]);

  useEffect(() => {
    const getDataFromServer = async () => {
      try {
        const response = await axios.get(`${url}/api/doctors`);
        setData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load doctors data.");
      }
    };
    getDataFromServer();
  }, [url]);

  return (
    <div className="text-white p-5 px-10 pt-20 bg-gray-900 py-10">
      <h1 className="text-3xl font-bold text-center mb-6 mt-3 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
        List of available doctors in {hospitalName}:
      </h1>

      {error && <p className="text-red-500 text-lg text-center">{error}</p>}

      {!data ? (
        <div className="items-center h-screen">
          <Loader />
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
            {Array.isArray(data[hospitalDoctor]) &&
            data[hospitalDoctor].length > 0 ? (
              data[hospitalDoctor].map((doctors) => (
                <div
                  key={doctors.id}
                  className="max-w-sm bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 shadow-lg shadow-gray-500"
                >
                  <img
                    className="rounded-t-lg w-full h-40 object-cover"
                    src={"/image1.png"}
                    alt={doctors.name}
                  />
                  <div className="p-5">
                    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                      {doctors.name}
                    </h5>
                    <p className="mb-3 font-bold text-gray-700 dark:text-gray-400">
                      {doctors.specialization}
                    </p>
                    <p className="mb-3 font-bold text-gray-700 dark:text-gray-400">
                      <span>Fee : </span> &#8377; {doctors.fee}
                    </p>
                    <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
                      Qualification: {doctors.qualification}
                    </p>

                    <Accordion onFormSubmit={setIsSubmitted} />
                    <NextThreeDaysPicker />

                    {/* Timing Selection */}
                    <p className="mb-3 font-normal text-gray-700 dark:text-gray-400 flex items-center mt-5">
                      Timings:
                      {doctors.timings?.map((time, idx) => (
                        <span
                          key={idx}
                          onClick={() => setSelectedTime(doctors.id, time)}
                          className={`border border-white mx-1 p-1 text-sm rounded cursor-pointer transition 
                            ${
                              selectedTime[doctors.id] === time
                                ? "bg-green-600 text-white"
                                : "hover:bg-green-600 hover:scale-105 text-white  "
                            }`}
                        >
                          {time}
                        </span>
                      ))}
                    </p>

                    {/* Book Appointment Button */}
                    {email ? (
                      <button
                        className={`inline-flex mt-2 w-full justify-center items-center px-3 py-2 text-sm font-medium text-center rounded-lg focus:ring-4 focus:outline-none ${
                          selectedTime[doctors.id] && isSubmitted
                            ? "bg-green-600 hover:bg-green-800 text-white"
                            : "bg-gray-500 cursor-not-allowed"
                        }`}
                        disabled={!selectedTime[doctors.id] || !isSubmitted}
                        onClick={() => {
                          setDoctorId(doctors.id);
                          setDoctorName(doctors.name);
                          navigate("/payment", {
                            state: { amount: doctors.fee },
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
                      <p className="text-red-500 font-semibold mt-4 text-center">
                        Please log in to book an appointment.
                      </p>
                    )}
                  </div>

                  {/* Online Consultancy Button */}
                  <div className="text-center font-bold">Or</div>
                  <div className="text-gray-300 p-2 text-center">
                    <button
                      onClick={() => email && navigate("/confirm")}
                      className={` ${
                        email
                          ? "hover:underline cursor-pointer"
                          : "cursor-not-allowed"
                      }`}
                      disabled={!email}
                    >
                      Request a One on One Online Consultancy ?
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex justify-center">
                <div className="md:w-[25rem] lg:w-[40rem]">
                  <Error />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
