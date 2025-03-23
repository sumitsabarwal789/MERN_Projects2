import React, { useEffect, useCallback, useContext, useState } from "react";
import { useNavigate } from "react-router";
import { UserContext, useSocket } from "../context/UserContext";
import { useHospitalDoctorStore } from "../components/store";
import { v4 as uuidv4 } from "uuid";

export default function Confirm() {
  const navigate = useNavigate();
  const socket = useSocket();
  const { email } = useContext(UserContext);
  const { joiningCode, setJoiningCode } = useHospitalDoctorStore();
  const [keyLoaded, setKeyLoaded] = useState(false);
  const [doctorInputCode, setDoctorInputCode] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  // Initialize and ensure joining code is loaded
  useEffect(() => {
    const storedCode = sessionStorage.getItem("joiningCode");
    if (storedCode && !joiningCode) {
      setJoiningCode(storedCode);
    }
    setKeyLoaded(true);
  }, [joiningCode, setJoiningCode]);

  // Handle form submission for both patient and doctor
  const handleSubmit = useCallback(
    async (selectedRole) => {
      setRole(selectedRole);
      setIsLoading(true);
      let key = joiningCode || sessionStorage.getItem("joiningCode");

      try {
        if (selectedRole === "patient") {
          if (!key) {
            key = uuidv4();
            setJoiningCode(key);
            console.log(`🔑 [Patient] New Secret Key Generated: ${key}`);
          } else {
            console.log(`🔑 [Patient] Using Existing Secret Key: ${key}`);
          }

          if (socket?.connected) {
            socket.emit("room:join", { email, joiningCode: key });
          } else {
            throw new Error("Socket connection is not established");
          }
        } else if (selectedRole === "doctor") {
          if (!doctorInputCode || doctorInputCode.trim() === "") {
            setError("Please enter a joining code provided by the patient");
            setIsLoading(false);
            return;
          }

          if (socket?.connected) {
            socket.emit("room:join", {
              email,
              joiningCode: doctorInputCode.trim(),
            });
          } else {
            throw new Error("Socket connection is not established");
          }
        }
      } catch (err) {
        console.error("Error during room join:", err);
        setError(err.message || "Failed to join the room. Please try again.");
        setIsLoading(false);
      }
    },
    [email, joiningCode, setJoiningCode, socket, doctorInputCode]
  );

  // Listen for socket events
  useEffect(() => {
    if (!socket) {
      setError("Socket connection is not available. Please refresh the page.");
      setIsLoading(false);
      return;
    }

    const handleRoomJoin = ({ email, joiningCode }) => {
      console.log(`✅ [Socket] User ${email} joined Room: ${joiningCode}`);
      setIsLoading(false);
      navigate(`/room/${joiningCode}`, {
        state: {
          code: joiningCode,
        },
      });
    };

    const handleJoinError = (errorMsg) => {
      console.error(`❌ [Socket] Error joining room: ${errorMsg}`);
      setError(errorMsg);
      setIsLoading(false);
    };

    const handleConnect = () => {
      console.log("Socket connected");
      setError(""); // Clear any connection errors when socket reconnects
    };

    const handleDisconnect = (reason) => {
      console.error(`Socket disconnected: ${reason}`);
      if (reason === "io server disconnect") {
        // The server has forcefully disconnected the socket
        setError("Lost connection to server. Please refresh the page.");
      }
    };

    socket.on("room:join", handleRoomJoin);
    socket.on("room:join:error", handleJoinError);
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    // Set up ping/pong to verify socket connection
    const pingInterval = setInterval(() => {
      if (socket.connected) {
        socket.emit("ping");
      }
    }, 15000);

    return () => {
      socket.off("room:join", handleRoomJoin);
      socket.off("room:join:error", handleJoinError);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      clearInterval(pingInterval);
    };
  }, [socket, navigate]);

  // Handle input change for doctor code
  const handleInputChange = (e) => {
    setDoctorInputCode(e.target.value);
    setError(""); // Clear any previous errors when input changes
  };

  // Handle code copy to clipboard
  const copyCodeToClipboard = () => {
    if (joiningCode) {
      navigator.clipboard.writeText(joiningCode).then(
        () => {
          setCodeCopied(true);
          setTimeout(() => setCodeCopied(false), 2000);
        },
        (err) => {
          console.error("Failed to copy code: ", err);
        }
      );
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-50">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-96 transform transition-all duration-300 relative">
          <button
            onClick={() => navigate("/search")}
            className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition"
            aria-label="Close"
          >
            ✖
          </button>

          <div className="flex flex-col items-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              {!role
                ? "Who are you?"
                : role === "patient"
                ? "Patient Room"
                : "Doctor Join"}
            </h3>

            {isLoading && (
              <div className="text-center my-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700 mx-auto"></div>
                <p className="text-gray-600 mt-2">Connecting to room...</p>
              </div>
            )}

            {error && (
              <div className="w-full bg-red-50 p-3 rounded-md border border-red-200 mb-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {role === "doctor" && !isLoading && (
              <div className="mt-4 w-full">
                <label
                  htmlFor="joiningCode"
                  className="block text-sm font-medium text-gray-700"
                >
                  Enter Patient's Joining Code
                </label>
                <input
                  type="text"
                  id="joiningCode"
                  value={doctorInputCode}
                  onChange={handleInputChange}
                  placeholder="Enter code provided by patient"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={isLoading}
                  autoFocus
                />
                <div className="mt-4 flex justify-between">
                  <button
                    onClick={() => setRole("")}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-600 transition-all"
                    disabled={isLoading}
                  >
                    Back
                  </button>
                  <button
                    onClick={() => handleSubmit("doctor")}
                    className={`bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-all shadow-lg ${
                      !doctorInputCode || isLoading
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-blue-700"
                    }`}
                    disabled={!doctorInputCode || isLoading}
                  >
                    Join Room
                  </button>
                </div>
              </div>
            )}

            {role === "patient" && !isLoading && (
              <div className="mt-4 w-full">
                <div className="bg-gray-100 p-4 rounded-lg relative">
                  <p className="text-sm text-gray-700">Your joining code:</p>
                  <div className="flex items-center mt-1">
                    <p className="text-xl font-mono font-bold text-green-600 flex-grow">
                      {joiningCode || "Generating..."}
                    </p>
                    <button
                      onClick={copyCodeToClipboard}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                      aria-label="Copy joining code"
                      disabled={!joiningCode}
                    >
                      {codeCopied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Share this code with your doctor so they can join your
                    consultation.
                  </p>
                </div>
                <div className="mt-4 flex justify-center">
                  <button
                    onClick={() => setRole("")}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-600 transition-all"
                    disabled={isLoading}
                  >
                    Back
                  </button>
                </div>
              </div>
            )}

            {!role && !isLoading && (
              <div className="mt-6 flex space-x-4">
                <button
                  onClick={() => handleSubmit("patient")}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all shadow-lg"
                  disabled={isLoading}
                >
                  Patient
                </button>

                <button
                  onClick={() => setRole("doctor")}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-lg"
                  disabled={isLoading}
                >
                  Doctor
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
