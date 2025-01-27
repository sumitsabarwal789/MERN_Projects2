import React from "react";
import { FaSearch } from "react-icons/fa";
import { NavLink } from "react-router";

export default function SearchBar() {
  return (
    <>
      <section
        className="mr-5 text-white
      "
      >
        <NavLink to={"/search"}>
          <button className="hidden lg:flex bg-green-600 hover:bg-green-800 px-2 py-1 text-sm rounded-md ">
            Search
            <FaSearch className=" h-3 w-3 mt-[4px] ml-2 text-white" />
          </button>
        </NavLink>
      </section>
    </>
  );
}
