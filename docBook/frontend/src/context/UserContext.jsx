import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useMemo } from "react";

export const UserContext = createContext();
export const SocketContext = createContext();

export const useSocket = () => {
  const socket = useContext(SocketContext);
  return socket;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);
  const [doctorsData, setDoctorsData] = useState(null);

  const socket = useMemo(() => io("http://localhost:3000"), []);

  useEffect(() => {
    const fetchUserDetails = async () => {
      const token = localStorage.getItem("jwtToken");

      if (!token) {
        setUser(null);
        setError("No user available. Please log in.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:3000/api/user/users",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // console.log("Fetched User Data:", response.data);
        setUser(response.data || null);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch user details."
        );
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, []);

  useEffect(() => {
    const fetchPatientDetails = async () => {
      const token = sessionStorage.getItem("jwtToken");

      if (!token) {
        setError("No patient available. Please log in.");
        return;
      }

      try {
        const response = await axios.get("http://localhost:3000/api/patients", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setPatient(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "patient details were not given."
        );
      }
    };

    fetchPatientDetails();
  }, []);

  useEffect(() => {
    const getDataFromServer = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/doctors");
        console.log(response.data);
        setDoctorsData(response.data); // Set doctor data
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load doctors data.");
      }
    };
    getDataFromServer();
  }, []);

  return (
    <SocketContext.Provider value={socket}>
      <UserContext.Provider
        value={{
          email: user?.email || "",
          firstName: user?.firstName || "",
          lastName: user?.lastName || "",
          patientName: patient?.fullname || "",
          age: patient?.age || "",
          patientNo: patient?.patientNo || "",
          room: 1,
        }}
      >
        {children}
      </UserContext.Provider>
    </SocketContext.Provider>
  );
};
