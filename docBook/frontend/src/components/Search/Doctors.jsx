import { useState, useEffect, useContext } from "react";
import { FlaskConical } from "lucide-react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router";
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
  const hospitalId =
    location.state?.hospitalId || sessionStorage.getItem("hospital_id");
  const hospitalName = data?.hospital?.name || location.state?.hospitalName;

  useEffect(() => {
    if (!hospitalId) return;
    const getDataFromServer = async () => {
      try {
        const response = await axios.get(
          `${url}/api/hospitals/${hospitalId}/doctors`
        );
        setData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load doctors for this hospital.");
        setData({ doctors: [] });
      }
    };
    getDataFromServer();
  }, [url, hospitalId]);

  if (!hospitalId) {
    return (
      <div className="min-h-screen bg-gray-900 px-6 pt-32 text-center text-white">
        <h1 className="text-2xl font-semibold">Choose a hospital first</h1>
        <p className="mt-2 text-gray-400">
          Find a hospital, then pick &quot;View doctors&quot; to see who you can book.
        </p>
        <Link
          to="/search"
          className="mt-6 inline-block rounded-xl bg-green-600 px-5 py-2.5 font-medium hover:bg-green-500"
        >
          Find a hospital
        </Link>
      </div>
    );
  }

  return (
    <div className="text-white p-5 px-10 pt-20 bg-gray-900 py-10">
      <h1 className="text-3xl font-bold text-center mb-6 mt-3 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
        Doctors at {hospitalName}
      </h1>

      {data?.sample && (
        <div className="mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-200 ring-1 ring-amber-500/30">
          <FlaskConical size={18} className="mt-0.5 shrink-0" />
          <p>
            <span className="font-semibold">Sample data.</span> These doctor
            profiles are placeholders for demonstrating booking. They are not
            real doctors at this hospital.
          </p>
        </div>
      )}

      {error && <p className="text-red-500 text-lg text-center">{error}</p>}

      {!data ? (
        <div className="items-center h-screen">
          <Loader />
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
            {Array.isArray(data.doctors) && data.doctors.length > 0 ? (
              data.doctors.map((doctors) => (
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
                    {doctors.sample && (
                      <span className="mb-2 inline-block rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-300 ring-1 ring-amber-500/30">
                        Sample profile
                      </span>
                    )}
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
                      Start a live video consultation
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
