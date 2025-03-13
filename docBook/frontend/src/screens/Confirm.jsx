import React, { useState, useEffect, useCallback, useContext } from "react";
import { useNavigate } from "react-router";
import { UserContext, useSocket } from "../context/UserContext";

export default function Confirm() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const socket = useSocket();
  const { email, room } = useContext(UserContext);

  const handleSubmitForm = useCallback(
    (e) => {
      e.preventDefault();
      socket.emit("room:join", { email, room });
    },
    [email, room, socket]
  );
  useEffect(() => {
    setIsOpen(true);
  }, []);

  const handleJoinRoom = useCallback(
    (data) => {
      const { email, room } = data;
      console.log(email, room);
      navigate(`/room/${room}`);
    },
    [navigate]
  );

  useEffect(() => {
    socket.on("room:join", handleJoinRoom);
    return () => {
      socket.off("room:join", handleJoinRoom);
    };
  }, [socket, handleJoinRoom]);

  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        {isOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 transform transition-all duration-300">
              {/* Close Button */}
              <button
                onClick={() => navigate("/search")}
                className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition"
              >
                ✖
              </button>

              {/* Icon */}
              <div className="flex flex-col items-center">
                <svg
                  className="mb-4 text-gray-500 w-14 h-14"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 11V6m0 8h.01M19 10a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>

                {/* Title */}
                <h3 className="text-xl font-semibold text-gray-800">
                  Who are you?
                </h3>

                {/* Buttons */}
                <div className="mt-6 flex space-x-4">
                  <button
                    onClick={handleSubmitForm}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all shadow-lg"
                  >
                    Patient
                  </button>

                  <button
                    onClick={() => navigate("/doctor-dashboard")}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-lg"
                  >
                    Doctor
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
