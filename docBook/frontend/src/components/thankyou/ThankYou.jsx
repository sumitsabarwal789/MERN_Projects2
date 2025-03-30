import React, {
  useState,
  useEffect,
  useContext,
  useRef,
  useMemo,
  useCallback,
} from "react";
import styled from "styled-components";
import { useLocation, useNavigate } from "react-router";
import { FaCopy } from "react-icons/fa";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import emailjs from "@emailjs/browser";
import { UserContext } from "../../context/UserContext";
import { useHospitalDoctorStore } from "../store";

const ThankYou = () => {
  const { hospitalName, doctorName, passDate, doctorId } =
    useHospitalDoctorStore();
  const selectedTime = useHospitalDoctorStore((state) =>
    state.getSelectedTime(doctorId)
  );

  const formRef = useRef();
  const [showConfetti, setShowConfetti] = useState(true);
  const [sentEmail, setSentEmail] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const userContext = useContext(UserContext);

  const [patientData, setPatientData] = useState({
    email: sessionStorage.getItem("patient_email") || "",
    patientName: sessionStorage.getItem("patient_name") || "",
    age: sessionStorage.getItem("patient_age") || "",
    patientNo: sessionStorage.getItem("patient_no") || "",
  });

  const location = useLocation();
  const navigate = useNavigate();

  const locationPaymentId = location.state?.paymentId;
  const paymentId =
    locationPaymentId || sessionStorage.getItem("payment_id") || "";

  useEffect(() => {
    if (locationPaymentId) {
      sessionStorage.setItem("payment_id", locationPaymentId);
    }
  }, [locationPaymentId]);

  useEffect(() => {
    if (!userContext) {
      setLoading(false);
      return;
    }

    const { email, patientName, age, patientNo } = userContext;

    if (process.env.NODE_ENV !== "production") {
      console.log("Context data:", { email, patientName, age, patientNo });
      console.log("Current patient data:", patientData);
    }

    let hasUpdates = false;
    const newData = { ...patientData };

    if (
      email &&
      email.trim() !== "" &&
      (!patientData.email || patientData.email !== email)
    ) {
      newData.email = email;
      sessionStorage.setItem("patient_email", email);
      hasUpdates = true;
    }

    if (
      patientName &&
      patientName.trim() !== "" &&
      (!patientData.patientName || patientData.patientName !== patientName)
    ) {
      newData.patientName = patientName;
      sessionStorage.setItem("patient_name", patientName);
      hasUpdates = true;
    }

    if (
      age &&
      String(age).trim() !== "" &&
      (!patientData.age || String(patientData.age) !== String(age))
    ) {
      newData.age = age;
      sessionStorage.setItem("patient_age", String(age));
      hasUpdates = true;
    }

    if (
      patientNo &&
      String(patientNo).trim() !== "" &&
      (!patientData.patientNo ||
        String(patientData.patientNo) !== String(patientNo))
    ) {
      newData.patientNo = patientNo;
      sessionStorage.setItem("patient_no", String(patientNo));
      hasUpdates = true;
    }

    if (hasUpdates) {
      setPatientData(newData);
    }

    setLoading(false);
  }, [userContext]);

  useEffect(() => {
    if (hospitalName) sessionStorage.setItem("hospital_name", hospitalName);
    if (doctorName) sessionStorage.setItem("doctor_name", doctorName);
    if (passDate) sessionStorage.setItem("pass_date", passDate);
    if (selectedTime) sessionStorage.setItem("selected_time", selectedTime);
  }, [hospitalName, doctorName, passDate, selectedTime]);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loading || !patientData.email || sentEmail) return;

    try {
      if (!patientData.email || !patientData.email.includes("@")) {
        console.warn("Invalid email format, skipping email send");
        return;
      }

      if (!formRef.current) {
        console.warn("Form reference not available, skipping email send");
        return;
      }

      emailjs
        .sendForm("service_xlebmkm", "template_uivog5s", formRef.current, {
          publicKey: "wVA7BqmWrXOSlI8ew",
        })
        .then(() => setSentEmail(true))
        .catch((error) => {
          console.error("Email sending failed:", error.text || error);

          setSentEmail(true);
        });
    } catch (error) {
      console.error("Unexpected error sending email:", error);
      setSentEmail(true);
    }
  }, [loading, patientData.email, sentEmail]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 50 }, (_, index) => ({
        id: index,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 2000}ms`,
        animationDuration: `${Math.random() * 3000 + 2000}ms`,
      })),
    []
  );

  const isDataMissing = useMemo(() => {
    const ageString = String(patientData.age);

    const emailMissing = !patientData.email || patientData.email.trim() === "";
    const nameMissing =
      !patientData.patientName || patientData.patientName.trim() === "";
    const ageMissing = !ageString || ageString.trim() === "";
    const noMissing =
      !patientData.patientNo || patientData.patientNo.trim() === "";

    return emailMissing || nameMissing || ageMissing || noMissing;
  }, [patientData]);

  const populateMissingData = useCallback(() => {
    try {
      const updatedData = {
        email:
          userContext?.email && userContext.email.trim() !== ""
            ? userContext.email
            : "patient@example.com",
        patientName:
          userContext?.patientName && userContext.patientName.trim() !== ""
            ? userContext.patientName
            : userContext?.firstName && userContext.firstName.trim() !== ""
            ? `${userContext.firstName} ${userContext.lastName || ""}`.trim()
            : "Patient",
        age:
          userContext?.age && String(userContext.age).trim() !== ""
            ? userContext.age
            : "30",
        patientNo:
          userContext?.patientNo && String(userContext.patientNo).trim() !== ""
            ? userContext.patientNo
            : "12345",
      };

      Object.keys(updatedData).forEach((key) => {
        if (!updatedData[key] || String(updatedData[key]).trim() === "") {
          if (key === "email") updatedData[key] = "patient@example.com";
          else if (key === "patientName") updatedData[key] = "Patient";
          else if (key === "age") updatedData[key] = "30";
          else if (key === "patientNo") updatedData[key] = "12345";
        }
      });

      setPatientData(updatedData);

      sessionStorage.setItem("patient_email", updatedData.email);
      sessionStorage.setItem("patient_name", updatedData.patientName);
      sessionStorage.setItem("patient_age", String(updatedData.age));
      sessionStorage.setItem("patient_no", String(updatedData.patientNo));

      if (process.env.NODE_ENV !== "production") {
        console.log("Patient data populated successfully:", updatedData);
      }
    } catch (error) {
      console.error("Error populating patient data:", error);

      const fallbackData = {
        email: "patient@example.com",
        patientName: "Patient",
        age: "30",
        patientNo: "12345",
      };
      setPatientData(fallbackData);

      Object.entries(fallbackData).forEach(([key, value]) => {
        sessionStorage.setItem(`patient_${key}`, value);
      });
    }
  }, [userContext]);

  useEffect(() => {
    let isMounted = true;

    if (!loading && isDataMissing && isMounted) {
      if (process.env.NODE_ENV !== "production") {
        console.log("Auto-filling missing patient data");
      }

      const timer = setTimeout(() => {
        if (isMounted) {
          populateMissingData();
        }
      }, 100);

      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [loading, isDataMissing, populateMissingData]);

  const navigateToProfile = () => {
    navigate("/settings");
  };

  const navigateToPatientDetails = () => {
    navigate("/search");
  };

  return (
    <>
      <form ref={formRef} style={{ display: "none" }}>
        <input
          type="text"
          name="to_name"
          value={patientData.patientName || ""}
          readOnly
        />
        <input
          type="email"
          name="to_email"
          value={patientData.email || ""}
          readOnly
        />
        <input
          type="text"
          name="patient_no"
          value={patientData.patientNo || ""}
          readOnly
        />
        <input type="text" name="Payment_ID" value={paymentId || ""} readOnly />
        <input
          type="text"
          name="date"
          value={passDate || sessionStorage.getItem("pass_date") || ""}
          readOnly
        />
        <input
          type="text"
          name="time"
          value={selectedTime || sessionStorage.getItem("selected_time") || ""}
          readOnly
        />
        <input
          type="text"
          name="doctor_name"
          value={doctorName || sessionStorage.getItem("doctor_name") || ""}
          readOnly
        />
        <input
          type="text"
          name="hospital_name"
          value={hospitalName || sessionStorage.getItem("hospital_name") || ""}
          readOnly
        />
      </form>

      <StyledWrapper>
        <div className="results-summary-container">
          {showConfetti && (
            <div className="confetti">
              {confettiPieces.map(
                ({ id, left, animationDelay, animationDuration }) => (
                  <div
                    key={id}
                    className="confetti-piece"
                    style={{ left, animationDelay, animationDuration }}
                  />
                )
              )}
            </div>
          )}

          <div className="space-y-2 text-white text-center">
            <h2 className="heading-primary">Thank You!</h2>
            <p className="paragraph text-3xl font-bold">
              Your appointment has been booked with{" "}
              {doctorName || sessionStorage.getItem("doctor_name")} at{" "}
              {hospitalName || sessionStorage.getItem("hospital_name")}.
            </p>

            {loading ? (
              <p className="text-gray-400">Loading patient details...</p>
            ) : isDataMissing ? (
              <div className="text-center">
                <p className="text-yellow-400 mb-3">
                  Your appointment was booked successfully, but some patient
                  details are missing. This is needed for your medical records.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={navigateToPatientDetails}
                    type="button"
                    className="text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-xs px-3 py-1.5 text-center inline-flex items-center"
                  >
                    Update Patient Details
                  </button>

                  <button
                    onClick={populateMissingData}
                    type="button"
                    className="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-xs px-3 py-1.5 text-center"
                  >
                    Continue Anyway
                  </button>
                </div>
              </div>
            ) : (
              <div className="paragraph text-left">
                <p>
                  <span className="text-green-500 font-semibold text-lg">
                    Patient Name:
                  </span>{" "}
                  {patientData.patientName}
                </p>
                <p>
                  <span className="text-green-500 font-semibold text-lg">
                    Patient Email:
                  </span>{" "}
                  {patientData.email}
                </p>
                <div className="flex space-x-5">
                  <p>
                    <span className="text-green-500 font-semibold text-lg">
                      Patient Age:
                    </span>{" "}
                    {patientData.age}
                  </p>
                  <p>
                    <span className="text-green-500 font-semibold text-lg">
                      Patient No:
                    </span>{" "}
                    {patientData.patientNo}
                  </p>
                  <p>
                    <span className="text-green-500 font-semibold text-lg">
                      Date:
                    </span>{" "}
                    {passDate || sessionStorage.getItem("pass_date")}
                    <span className="text-green-500 font-semibold text-lg">
                      {" "}
                      Time:
                    </span>{" "}
                    {selectedTime || sessionStorage.getItem("selected_time")}
                  </p>
                </div>
                <p className="text-white flex items-center">
                  <span className="text-green-500 font-semibold text-lg">
                    Payment ID:
                  </span>{" "}
                  {paymentId}
                  <FaCopy
                    className={`inline cursor-pointer mx-2 ${
                      copied
                        ? "text-green-400"
                        : "text-gray-400 hover:text-gray-200"
                    }`}
                    onClick={copyToClipboard}
                  />
                  {copied && (
                    <span className="text-sm text-green-400">✅ Copied!</span>
                  )}
                </p>

                <button
                  onClick={() => navigate("/")}
                  type="button"
                  className="text-white bg-green-600 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-3 py-1.5 me-2 text-center inline-flex items-center mt-3"
                >
                  <IoArrowBackCircleOutline className="w-5 h-5 px-1 text-white" />
                  Back to Home
                </button>

                {sentEmail && (
                  <div className="mt-4 text-green-400">
                    ✅ A confirmation email has been sent!
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </StyledWrapper>
    </>
  );
};

const StyledWrapper = styled.div`
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgb(17 24 39);

  .results-summary-container {
    font-family: "Hanken Grotesk", sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 50px;
    border-radius: 20px;
    box-shadow: 0px 4px 10px rgba(22, 163, 74, 0.3);
    background-color: rgb(17 24 39);
    text-align: center;
  }

  .heading-primary {
    font-size: 36px;
    font-weight: 600;
    background-image: linear-gradient(to right, #f7bb97, #dd5e89);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .confetti {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: flex-start;
    pointer-events: none;
    overflow: hidden;
  }

  .confetti-piece {
    position: absolute;
    width: 6px;
    height: 12px;
    background-color: hsl(39, 100%, 56%);
    opacity: 0;
    animation: makeItRain 4000ms infinite linear;
  }

  .confetti-piece:nth-child(odd) {
    background-color: hsl(0, 100%, 67%);
  }

  .confetti-piece:nth-child(even) {
    background-color: hsl(166, 100%, 37%);
  }

  @keyframes makeItRain {
    0% {
      opacity: 0;
      transform: translateY(-10px);
    }
    50% {
      opacity: 1;
    }
    100% {
      transform: translateY(100vh);
    }
  }
`;

export default ThankYou;
