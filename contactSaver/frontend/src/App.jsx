import React from "react";
import Navbar from "./components/Navbar";
import Card from "./components/Card";
import InputCard from "./components/InputCard";

function App() {
  return (
    <>
      <div className=" bg-gray-900">
        <Navbar />
        <InputCard />
        <hr />
        <Card />
      </div>
    </>
  );
}

export default App;
