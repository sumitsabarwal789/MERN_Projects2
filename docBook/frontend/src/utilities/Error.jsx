import React from "react";
import { useNavigate } from "react-router";
import { IoArrowBackCircleOutline } from "react-icons/io5";

export default function Error() {
  const navigate = useNavigate();
  return (
    <>
      <section className="bg-gray-900 h-screen z-0">
        <div
          id="alert-additional-content-2"
          className="p-4 mb-4 text-red-800 border border-red-300 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 dark:border-red-800 "
          role="alert"
        >
          <div className="flex items-center">
            <svg
              className="shrink-0 w-4 h-4 me-2"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z" />
            </svg>
            <span className="sr-only">Info</span>
            <h3 className="text-lg font-medium">
              No Doctors are currently available for this Hospital
            </h3>
          </div>
          <div className="mt-2 mb-4 text-sm">
            More info about this info danger goes here. This example text is
            going to run a bit longer so that you can see how spacing within an
            alert works with this kind of content.
          </div>
          <div className="flex">
            <button
              onClick={() => navigate("/search")}
              type="button"
              className="text-white bg-red-800 hover:bg-red-900 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-xs px-3 py-1.5 me-2 text-center inline-flex items-center dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-800"
            >
              <IoArrowBackCircleOutline className="w-5 h-5 px-1 text-white" />
              Go Back
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
