import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { useHospitalDoctorStore } from "../store";
import { UserContext } from "../../context/UserContext";
import Loader from "../../utilities/Loader";

export default function ValueData() {
  const { url } = useContext(UserContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { setHospitalName } = useHospitalDoctorStore();

  const getDataFromServer = async () => {
    try {
      const response = await axios.get(`${url}/api/data`);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load hospital data. Please try again later.");
    }
  };

  useEffect(() => {
    getDataFromServer();
  }, [url]);

  return (
    <div className="text-white p-5 mx-10 mt-5">
      <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
        List of Hospitals:
      </h1>

      {error && <p className="text-red-500 text-lg text-center">{error}</p>}

      {!data ? (
        <div className=" h-screen">
          <Loader />
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
            {Array.isArray(data.hospitals) && data.hospitals.length > 0 ? (
              data.hospitals.map((hospital, index) => (
                <div
                  key={index}
                  className="max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700"
                >
                  <a href="#">
                    <img
                      className="rounded-t-lg w-full h-40 object-cover"
                      src={hospital.image}
                      alt={hospital.facility_name}
                    />
                  </a>
                  <div className="p-5">
                    <a href="#">
                      <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                        {hospital.facility_name}
                      </h5>
                    </a>
                    <p className="mb-3 font-bold text-gray-700 dark:text-gray-400">
                      {hospital.category}
                    </p>
                    <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
                      Address: {hospital.district}
                    </p>
                    <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
                      Pin: {hospital.pin_code} Contact: {hospital.mobile_number}
                    </p>
                    <button
                      onClick={() => {
                        setHospitalName(hospital.facility_name);
                        navigate("/doctors", {
                          state: { hospitalName: hospital.facility_name },
                        });
                      }}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-green-800"
                    >
                      Check available Doctors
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
        </div>
      )}
    </div>
  );
}
