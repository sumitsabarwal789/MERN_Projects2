import React, { useState, useEffect, useContext, useRef } from "react";
import styled from "styled-components";
import { useLocation, useNavigate } from "react-router";
import { FaCopy } from "react-icons/fa";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import emailjs from "@emailjs/browser";
import { UserContext } from "../../context/UserContext";
import { useHospitalDoctorStore } from "../store";
import Loader from "../../utilities/Loader";

const ThankYou = () => {
  const { hospitalName, doctorName, passDate, doctorId } =
    useHospitalDoctorStore();
  const selectedTime = useHospitalDoctorStore((state) =>
    state.getSelectedTime(doctorId)
  );
  const form = useRef();
  const [showConfetti, setShowConfetti] = useState(true);
  const [sentEmail, setSentEmail] = useState(false);
  const { email, patientName, age, patientNo } = useContext(UserContext);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const paymentIdFromState = location.state?.paymentId;

  const [appointmentDetails, setAppointmentDetails] = useState({
    paymentId: paymentIdFromState || sessionStorage.getItem("paymentId"),
    doctorName: doctorName || sessionStorage.getItem("doctorName"),
    hospitalName: hospitalName || sessionStorage.getItem("hospitalName"),
    passDate: passDate || sessionStorage.getItem("passDate"),
    selectedTime: selectedTime || sessionStorage.getItem("selectedTime"),
    email: email || sessionStorage.getItem("email"),
    patientName: patientName || sessionStorage.getItem("patientName"),
    age: age || sessionStorage.getItem("age"),
    patientNo: patientNo || sessionStorage.getItem("patientNo"),
  });

  useEffect(() => {
    if (paymentIdFromState) {
      sessionStorage.setItem("paymentId", paymentIdFromState);
      setAppointmentDetails((prev) => ({
        ...prev,
        paymentId: paymentIdFromState,
      }));
    }

    if (doctorName) {
      sessionStorage.setItem("doctorName", doctorName);
      setAppointmentDetails((prev) => ({ ...prev, doctorName }));
    }

    if (hospitalName) {
      sessionStorage.setItem("hospitalName", hospitalName);
      setAppointmentDetails((prev) => ({ ...prev, hospitalName }));
    }

    if (passDate) {
      sessionStorage.setItem("passDate", passDate);
      setAppointmentDetails((prev) => ({ ...prev, passDate }));
    }

    if (selectedTime) {
      sessionStorage.setItem("selectedTime", selectedTime);
      setAppointmentDetails((prev) => ({ ...prev, selectedTime }));
    }

    if (email) {
      sessionStorage.setItem("email", email);
      setAppointmentDetails((prev) => ({ ...prev, email }));
    }

    if (patientName) {
      sessionStorage.setItem("patientName", patientName);
      setAppointmentDetails((prev) => ({ ...prev, patientName }));
    }

    if (age) {
      sessionStorage.setItem("age", age);
      setAppointmentDetails((prev) => ({ ...prev, age }));
    }

    if (patientNo) {
      sessionStorage.setItem("patientNo", patientNo);
      setAppointmentDetails((prev) => ({ ...prev, patientNo }));
    }
  }, [
    paymentIdFromState,
    doctorName,
    hospitalName,
    passDate,
    selectedTime,
    email,
    patientName,
    age,
    patientNo,
  ]);

  console.log(appointmentDetails.paymentId);
  const copyToClipboard = () => {
    navigator.clipboard.writeText(appointmentDetails.paymentId);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const generateConfetti = (numPieces) => {
    return Array.from({ length: numPieces }, (_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2000}ms`,
      animationDuration: `${Math.random() * 3000 + 2000}ms`,
    }));
  };

  const confettiPieces = generateConfetti(50);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const sendEmail = () => {
    if (!appointmentDetails.email) {
      console.error("User email is missing, cannot send email.");
      return;
    }

    console.log("Sending email to:", appointmentDetails.email);

    emailjs
      .sendForm("service_xlebmkm", "template_uivog5s", form.current, {
        publicKey: "wVA7BqmWrXOSlI8ew",
      })
      .then(
        (response) => {
          console.log("SUCCESS!", response);
        },
        (error) => {
          console.log("FAILED...", error.text);
        }
      );
  };

  useEffect(() => {
    if (
      appointmentDetails.email &&
      appointmentDetails.patientName &&
      appointmentDetails.hospitalName &&
      appointmentDetails.doctorName &&
      appointmentDetails.paymentId
    ) {
      setIsLoaded(true);
    } else {
      console.log("Missing data:", appointmentDetails);
      setError("Some booking details are missing. Please contact support.");
    }
  }, [appointmentDetails]);

  useEffect(() => {
    if (isLoaded && !sentEmail) {
      sendEmail();
      setSentEmail(true);

      const timer = setTimeout(() => {
        setSentEmail(false);
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [isLoaded]);

  if (!isLoaded && !error) {
    return (
      <StyledWrapper>
        <div className="results-summary-container">
          <div className="space-y-2 text-white text-center">
            <h2 className="heading-primary">Loading Your Booking...</h2>
            <p className="paragraph text-xl">
              Please wait while we fetch your appointment details
            </p>
            <Loader />
          </div>
        </div>
      </StyledWrapper>
    );
  }

  return (
    <>
      <form ref={form} style={{ display: "none" }}>
        {/* Hidden Form (EmailJS requires a form) */}
        <input
          type="text"
          name="to_name"
          value={appointmentDetails.patientName || ""}
          readOnly
        />
        <input
          type="email"
          name="to_email"
          value={appointmentDetails.email || ""}
          readOnly
        />
        <input
          type="text"
          name="patient_no"
          value={appointmentDetails.patientNo || ""}
          readOnly
        />
        <input
          type="text"
          name="Payment_ID"
          value={appointmentDetails.paymentId || ""}
          readOnly
        />
        <input
          type="text"
          name="date"
          value={appointmentDetails.passDate || ""}
          readOnly
        />
        <input
          type="text"
          name="time"
          value={appointmentDetails.selectedTime || ""}
          readOnly
        />
        <input
          type="text"
          name="doctor_name"
          value={appointmentDetails.doctorName || ""}
          readOnly
        />
        <input
          type="text"
          name="hospital_name"
          value={appointmentDetails.hospitalName || ""}
          readOnly
        />
      </form>

      <StyledWrapper>
        <div className="results-summary-container ">
          {showConfetti && (
            <div className="confetti">
              {confettiPieces.map(
                ({ id, left, animationDelay, animationDuration }) => (
                  <div
                    key={id}
                    className="confetti-piece"
                    style={{
                      left,
                      animationDelay,
                      animationDuration,
                    }}
                  />
                )
              )}
            </div>
          )}

          <div className="space-y-2 text-white text-center">
            <h2 className="heading-primary">Thank You!</h2>
            <p className="paragraph text-3xl font-bold text-wrap">
              Your appointment has been Booked with{" "}
              {appointmentDetails.doctorName} at{" "}
              {appointmentDetails.hospitalName}
            </p>

            {error ? (
              <p className="text-red-500">{error}</p>
            ) : appointmentDetails.email ? (
              <div className="paragraph text-left">
                <p>
                  <span className="text-green-500 font-semibold text-lg">
                    Patient Name:
                  </span>{" "}
                  {appointmentDetails.patientName}
                </p>
                <p>
                  <span className="text-green-500 font-semibold text-lg">
                    Patient email:
                  </span>{" "}
                  {appointmentDetails.email}
                </p>
                <div className="flex space-x-5">
                  <p>
                    <span className="text-green-500 font-semibold text-lg">
                      Patient Age:
                    </span>{" "}
                    {appointmentDetails.age}
                  </p>
                  <p>
                    <span className="text-green-500 font-semibold text-lg">
                      Patient No:
                    </span>{" "}
                    {appointmentDetails.patientNo}
                  </p>
                  <p>
                    <span className="text-green-500 font-semibold text-lg">
                      Date:
                    </span>{" "}
                    {appointmentDetails.passDate}{" "}
                    <span className="text-green-500 font-semibold text-lg">
                      {" "}
                      Time:{" "}
                    </span>{" "}
                    {appointmentDetails.selectedTime}
                  </p>
                </div>
                <p className="text-white">
                  <span className="text-green-500 font-semibold text-lg">
                    Payment ID:
                  </span>{" "}
                  {appointmentDetails.paymentId}
                  <FaCopy
                    className="inline cursor-pointer text-gray-400 hover:text-gray-200 mx-1 mb-1"
                    onClick={copyToClipboard}
                  />
                </p>
                {copied && (
                  <p className="text-sm text-green-400 mt-2 transition-opacity duration-300">
                    ✅ Copied to clipboard!
                  </p>
                )}
                <button
                  onClick={() => navigate("/")}
                  type="button"
                  className="text-white bg-green-600 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-3 py-1.5 me-2 text-center inline-flex items-center mt-3"
                >
                  <IoArrowBackCircleOutline className="w-5 h-5 px-1 text-white" />
                  Back to Home
                </button>

                {sentEmail && (
                  <div
                    className="mt-4
                "
                  >
                    A mail has been sent to your emailID with your Booking
                    Details ✅
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-400">Loading patient details...</p>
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
