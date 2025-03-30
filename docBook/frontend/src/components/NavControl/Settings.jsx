import React from "react";
import { NavLink } from "react-router";

const Settings = () => {
  return (
    <>
      <section className="mt-20">
        <h1 className="text-5xl font-bold text-center mb-6 mt-3 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
          Settings
        </h1>

        <div className="items">
          <ul className="text-white flex flex-col justify-start space-y-4 mx-10 text-clip text-xl">
            <li>
              <NavLink to={"/settings/update"}>Account</NavLink>
            </li>
            <hr className=" border-neutral-400" />
            <li>
              <NavLink to={"/Bookings"}>My Bookings</NavLink>
            </li>
            <hr className=" border-neutral-400" />
            <li>
              <NavLink to={"/about"}>About</NavLink>
            </li>
            <hr className=" border-neutral-400" />
            <li>
              <NavLink to={"/license"}>License Agreement</NavLink>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
};

export default Settings;
