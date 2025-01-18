import React from "react";
import Navbars from "./components/Navbars";
import Home from "./components/Home/Home";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <section className=" h-full w-full bg-gray-900">
        <Navbars />

        <section className="mx-12 md:mx-28 my-5">
          <Home />
          <hr className="h-px  bg-gray-200 border-0 dark:bg-gray-700" />
        </section>

        <Footer />
      </section>
    </>
  );
}

export default App;
