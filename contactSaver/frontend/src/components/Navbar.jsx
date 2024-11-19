import React from "react";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <a className="navbar-brand" href="#">
          Contacts
        </a>
        <form className="d-flex" role="search">
          <input
            className="form-control me-2  text-white"
            type="search"
            placeholder="Enter your name"
            aria-label="Search"
          />
          <button className="btn bg-success" type="submit">
            Search
          </button>
        </form>
      </div>
    </nav>
  );
}

export default Navbar;
