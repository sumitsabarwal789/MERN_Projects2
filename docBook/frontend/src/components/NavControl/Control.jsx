import React from "react";
import { Routes, Route } from "react-router";
import Settings from "./Settings";

function Control() {
  return (
    <>
      <Routes>
        <Route path="/Settings" element={<Settings />}></Route>
      </Routes>
    </>
  );
}

export default Control;
