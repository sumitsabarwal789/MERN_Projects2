import React from "react";
import { ImCheckmark } from "react-icons/im";
import Card from "./ Card";
import { NavLink } from "react-router";
import styles from "./Home.module.css";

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
            Book appointments instantly, Health made hassle-free with DocBook.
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
              className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-green-600 rounded-lg shadow-md transition-all duration-300 hover:bg-green-800 focus:ring-4 focus:ring-green-900"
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
            <NavLink
              to={"/about"}
              className="py-3 px-5 sm:ms-4 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
            >
              Learn more
            </NavLink>
          </div>
        </div>
        <div className="hidden md:block pt-0 md:pt-20 lg:pt-0">
          <img src="/logo.png" alt="" srcSet="" />
        </div>
      </section>

      <hr className="h-px  bg-gray-200 border-0 dark:bg-gray-700" />

      <div className="flex  items-center justify-center mt-10">
        <div className="w-max">
          <h1
            className={`${styles.typingText} overflow-hidden whitespace-nowrap border-r-4 border-r-white text-2xl lg:pr-5 lg:text-5xl text-white font-bold`}
          >
            Simplifying Healthcare for{" "}
            <span className="text-green-600">You</span>
          </h1>
        </div>
      </div>

      <section className="card pt-16 grid md:grid-cols-2 lg:grid-cols-3 justify-center ">
        <Card
          heading={"Variety of Hospitals to choose from  "}
          image={"./image2.jpg"}
          description={
            "When selecting a hospital for business collaboration or investment, it's essential to consider the variety of hospital types available. General hospitals offer a broad range of services, making them a stable and high-demand choice. Specialized hospitals, such as cardiology or oncology centers, cater to niche markets with advanced treatments. Teaching hospitals provide cutting-edge research and training opportunities, ideal for innovation-driven partnerships. Private hospitals focus on premium healthcare experiences, attracting high-value patients, while public hospitals serve large populations with government support. Understanding these options helps businesses align their strategies with the right healthcare institutions for maximum growth and impact."
          }
        />
        <Card
          heading={"Availability of Doctors all over India"}
          image={"./image1.png"}
          description={
            "The availability of doctors across India presents both challenges and business opportunities in the healthcare sector. Urban centers have a surplus of medical professionals, leading to a competitive private healthcare market, while rural areas face a shortage, creating demand for innovative solutions like telemedicine, mobile clinics, and healthcare startups. Businesses investing in digital health platforms, AI-driven diagnostics, and hospital expansion in underserved regions can tap into a growing market. Government initiatives and public-private partnerships further open avenues for collaboration, making healthcare accessibility a lucrative and socially impactful business opportunity in India."
          }
        />
        <Card
          heading={"Consult a Doctor online at ease"}
          image={"./image3.jpg"}
          description={
            "Busy. No Problem , Our business is transforming healthcare accessibility by offering seamless online doctor consultations. Through our platform, patients can connect with qualified doctors across specialties, anytime and anywhere. We provide a scalable and cost-effective model, including subscription plans, on-demand consultations, and corporate healthcare solutions. Leveraging AI-driven diagnostics and a user-friendly interface, we enhance patient experience while optimizing operational efficiency. With government support for digital healthcare and growing demand for telemedicine, our platform is set to redefine medical accessibility, making quality healthcare more convenient and affordable for everyone."
          }
        />
      </section>
    </>
  );
}

export default Home;
