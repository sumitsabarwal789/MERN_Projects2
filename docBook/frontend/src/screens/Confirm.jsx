import React, { useState, useEffect, useCallback, useContext } from "react";
import { useNavigate } from "react-router";
import { UserContext, useSocket } from "../context/UserContext";
import { useHospitalDoctorStore } from "../components/store";
import { v4 as uuidv4 } from "uuid";

export default function Confirm() {
  const [isOpen] = useState(true);
  const navigate = useNavigate();
  const socket = useSocket();
  const { email } = useContext(UserContext);
  const { secretKey, setSecretKey } = useHospitalDoctorStore();
  const [isKeyUpdated, setIsKeyUpdated] = useState(false);

  useEffect(() => {
    if (secretKey) {
      console.log(`Updated Secret Key in Zustand: ${secretKey}`);
      setIsKeyUpdated(true); // Ensure UI knows key is updated
    }
  }, [secretKey]);

  const handleSubmit = useCallback(
    async (role) => {
      let key = secretKey; // Get the latest Zustand state

      if (role === "patient") {
        if (!key) {
          key = uuidv4();
          setSecretKey(key);
          console.log(`🔑 New Key Generated for Patient: ${key}`);
        }
      }

      if (role === "doctor") {
        key = sessionStorage.getItem("secretKey") || secretKey;
        if (!key) {
          alert(
            "❌ No active patient session found. Please wait for a patient to join first."
          );
          return;
        }
        console.log(`🩺 Doctor using Patient's Secret Key: ${key}`);
      }

      console.log(`🚀 Role: ${role}, Using Key: ${key}`);

      if (socket?.connected) {
        socket.emit("room:join", { email, secretKey: key });
      } else {
        console.error("⚠️ Socket is not connected.");
      }
    },
    [email, secretKey, setSecretKey, socket]
  );

  useEffect(() => {
    if (!socket) return;

    socket.on("room:join", ({ email, secretKey }) => {
      console.log(`✅ User ${email} joined Room: ${secretKey}`);
      navigate(`/room/${secretKey}`);
    });

    return () => {
      socket.off("room:join");
    };
  }, [socket, navigate]);
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 transform transition-all duration-300 relative">
            <button
              onClick={() => navigate("/search")}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition"
            >
              ✖
            </button>

            <div className="flex flex-col items-center">
              <h3 className="text-xl font-semibold text-gray-800">
                Who are you?
              </h3>

              <div className="mt-6 flex space-x-4">
                <button
                  onClick={() => handleSubmit("patient")}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all shadow-lg"
                >
                  Patient
                </button>

                <button
                  onClick={() => handleSubmit("doctor")}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-lg"
                  disabled={!isKeyUpdated} // Disable until key is updated
                >
                  Doctor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
