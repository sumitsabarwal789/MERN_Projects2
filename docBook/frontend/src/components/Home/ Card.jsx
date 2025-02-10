import React from "react";
import { NavLink } from "react-router";

function Card({ heading, image, description }) {
  const truncateText = (text, limit) => {
    if (!text) return ""; // Ensure text is always defined
    return text.length > limit ? text.substring(0, limit) + "..." : text;
  };
  return (
    <>
      <div className="max-w-md lg:max-w-[19rem] bg-white border border-gray-200 rounded-lg  dark:bg-gray-800 dark:border-gray-700 mb-10 shadow-md shadow-gray-500 ">
        <a href="#">
          <img className="rounded-t-lg w-screen h-40" src={image} alt="" />
        </a>
        <div className="p-5">
          <a href="#">
            <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              {heading}
            </h5>
          </a>
          <p className="mb-3 font-normal text-gray-700 dark:text-gray-400">
            {truncateText(description, 100)}
          </p>
          <NavLink
            to={"/blog"}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-blue-300  dark:focus:ring-green-800"
          >
            Read more
            <svg
              className="rtl:rotate-180 w-3.5 h-3.5 ms-2"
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
        </div>
      </div>
    </>
  );
}

export default Card;
