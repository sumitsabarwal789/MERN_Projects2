import React, { useState, useContext } from "react";
import axios from "axios";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { GreenAlert } from "../../utilities/Alert";
import { UserContext } from "../../context/UserContext";
import { Loader } from "lucide-react";

const Accordion = ({ onFormSubmit }) => {
  const [patientData, setPatientData] = useState({
    fullname: "",
    age: "",
    contact: "",
  });
  const { email, url } = useContext(UserContext);
  const [openIndex, setOpenIndex] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setPatientData({
      ...patientData,
      [name]: name === "age" ? Math.max(0, Number(value)) : value,
    });
  };

  const sendDataToServer = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${url}/api/patients`, patientData);

      console.log("Response from server:", response.data);
      const { token } = response.data;

      sessionStorage.setItem("jwtToken", token);

      setIsSubmitted(true);
      onFormSubmit(true);
      setShowAlert(true);
    } catch (error) {
      console.error("Error sending data to the server:", error);
      setErrorMessage("Failed to submit. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const accordionData = [
    {
      title: "Fill Patient Details",
      content: "Please enter the details below.",
    },
  ];

  return (
    <div className="w-full max-w-md mx-auto my-4">
      {accordionData.map((item, index) => (
        <div key={index} className="border border-gray-300 rounded-lg">
          <button
            onClick={() => toggleAccordion(index)}
            className="w-full text-left font-semibold text-sm flex p-4 focus:outline-none"
          >
            {item.title}
            <span>
              <MdOutlineKeyboardArrowDown className="w-4 h-4 mx-1 mt-1" />
            </span>
          </button>

          {openIndex === index && (
            <div className="p-4">
              <form
                onSubmit={(e) => sendDataToServer(e, { isSubmitted: true })}
              >
                <div className="grid gap-4 mb-4">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-white">
                      Full Name
                    </label>
                    <input
                      onChange={handleInputChange}
                      value={patientData.fullname}
                      type="text"
                      name="fullname"
                      className="border bg-gray-900 text-white border-gray-300 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-white">
                      Age
                    </label>
                    <input
                      onChange={handleInputChange}
                      value={patientData.age}
                      type="number"
                      name="age"
                      className="border border-gray-300 bg-gray-900 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                      placeholder="21"
                      required
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-white">
                      Phone Number
                    </label>
                    <input
                      onChange={handleInputChange}
                      value={patientData.contact}
                      type="tel"
                      name="contact"
                      className="border border-gray-300 bg-gray-900 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                      placeholder="123-456-7890"
                      required
                    />
                  </div>
                </div>

                {/*  Success Message */}
                {isSubmitted && showAlert ? (
                  <GreenAlert
                    successText="Details Updated. Now click on Book to confirm your appointment."
                    onClose={() => setShowAlert(false)}
                  />
                ) : (
                  <button
                    className={`w-full p-2 mt-4 text-white bg-gradient-to-r from-green-500 to-[#28783C] rounded-lg 
                              transition-transform duration-300 shadow-lg flex items-center justify-center 
                              ${
                                loading && !email
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:scale-105"
                              }`}
                    type="submit"
                    disabled={!email}
                    aria-busy={loading}
                  >
                    {loading ? (
                      <Loader className="animate-spin w-5 h-5" />
                    ) : (
                      "Submit"
                    )}
                  </button>
                )}

                {/*  Show error message if submission fails */}
                {errorMessage && (
                  <p className="text-red-500 mt-2">{errorMessage}</p>
                )}
              </form>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Accordion;
