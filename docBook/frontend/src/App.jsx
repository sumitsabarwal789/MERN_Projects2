import React from "react";
import Navbars from "./components/Navbars";
import Verify from "./components/AuthLayout/Verify";

function App() {
  return (
    <>
      <section className="bg-gray-900 h-full w-full">
        <Navbars />
        <Verify />
        <section className="mx-40"></section>
      </section>
    </>
  );
}

export default App;
