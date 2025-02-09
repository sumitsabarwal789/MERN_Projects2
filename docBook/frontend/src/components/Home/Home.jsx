import React from "react";
import { ImCheckmark } from "react-icons/im";
import Card from "./ Card";
import { NavLink } from "react-router";

function Home() {
  return (
    <>
      <section className="flex pb-6 pt-20">
        <div className="py-8  max-w-screen-xl  lg:py-16 lg:pl-20">
          <div className="block md:hidden pb-10">
            <img src="/logo.png" alt="" srcSet="" />
          </div>
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight leading-none text-gray-900 md:text-5xl lg:text-6xl dark:text-white text-center md:text-start">
            Your health simplified
          </h1>
          <p className="mb-8 text-lg font-normal  lg:text-xl   text-white">
            Find the right <span className="font-bold">doctor, {""}</span>
            Book appointments instantly, Health made hassle-free with Dochub.
          </p>
          <div className="check-list pb-10  space-y-3">
            <p className="flex text-white ">
              <ImCheckmark className="text-green-600 mx-2 mt-1" /> Schedule
              appointments anytime, anywhere.
            </p>
            <p className="flex text-white  ">
              {" "}
              <ImCheckmark className="text-green-600 mx-2  mt-1" />
              Avoid waiting in long queues.
            </p>
            <p className="flex text-white  ">
              <ImCheckmark className="text-green-600 mx-2 mt-1" />
              Access top doctors near you.
            </p>
            <p className="flex text-white  ">
              <ImCheckmark className="text-green-600 mx-2 mt-1" />
              Get reminders for appointments.
            </p>
          </div>
          <div className="flex flex-col space-y-4 sm:flex-row  sm:space-y-0">
            <NavLink
              to={"/search"}
              className="inline-flex justify-center items-center py-3  text-base font-medium text-center text-white rounded-lg bg-green-600 hover:bg-green-800 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-900 px-4"
            >
              Book Now
              <svg
                className="w-3.5 h-3.5 ms-2 rtl:rotate-180"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M1 5h12m0 0L9 1m4 4L9 9"
                />
              </svg>
            </NavLink>
            <a
              href="#"
              className="py-3 px-5 sm:ms-4 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
            >
              Learn more
            </a>
          </div>
        </div>
        <div className="hidden md:block pt-0 md:pt-20 lg:pt-0">
          <img src="/logo.png" alt="" srcSet="" />
        </div>
      </section>

      <hr className="h-px  bg-gray-200 border-0 dark:bg-gray-700" />

      <section className="card pt-16 grid md:grid-cols-2 lg:grid-cols-3 justify-center ">
        <Card heading={"Best gay app"} image={"./image2.jpg"} />
        <Card heading={"Best app"} image={"./image1.png"} />
        <Card heading={""} image={"./image3.jpeg"} />
      </section>
    </>
  );
}

export default Home;
