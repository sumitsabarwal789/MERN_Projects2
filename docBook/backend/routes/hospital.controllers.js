import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/hospitals", async (req, res) => {
  const options = {
    method: "GET",
    url: "https://indian-hospitals.p.rapidapi.com/hospitals/all",
    headers: {
      "x-rapidapi-key": "5450c171efmsha75af24c612a3ccp1ffb6cjsnccb3e3875fe9",
      "x-rapidapi-host": "indian-hospitals.p.rapidapi.com",
    },
  };

  try {
    // Fetch data from the API
    const response = await axios.request(options);
    res.status(200).json(response.data); // Send the fetched data to the client
  } catch (error) {
    console.error("Error fetching data:", error.message);
    res.status(500).json({ message: "Failed to fetch hospital data" }); // Send error if the API call fails
  }
});

router.get("/hospitals/state", async (req, res) => {
  const options = {
    method: "GET",
    url: "https://indian-hospitals.p.rapidapi.com/hospitals/state/Punjab",
    headers: {
      "x-rapidapi-key": "5450c171efmsha75af24c612a3ccp1ffb6cjsnccb3e3875fe9",
      "x-rapidapi-host": "indian-hospitals.p.rapidapi.com",
    },
  };

  try {
    const response = await axios.request(options);
    res.json(response.data); // Send the API response as JSON
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

router.get("/hospitals/city", async (req, res) => {
  const options = {
    method: "GET",
    url: "https://indian-hospitals.p.rapidapi.com/hospitals/city/Guwahati",
    headers: {
      "x-rapidapi-key": "5450c171efmsha75af24c612a3ccp1ffb6cjsnccb3e3875fe9",
      "x-rapidapi-host": "indian-hospitals.p.rapidapi.com",
    },
  };

  try {
    const response = await axios.request(options);
    res.json(response.data); // Send the API response as JSON
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

router.get("/hospitals/pincode", async (req, res) => {
  const options = {
    method: "GET",
    url: "https://indian-hospitals.p.rapidapi.com/hospitals/pin/786125",
    headers: {
      "x-rapidapi-key": "5450c171efmsha75af24c612a3ccp1ffb6cjsnccb3e3875fe9",
      "x-rapidapi-host": "indian-hospitals.p.rapidapi.com",
    },
  };

  try {
    const response = await axios.request(options);
    res.json(response.data); // Send the API response as JSON
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

export default router;
