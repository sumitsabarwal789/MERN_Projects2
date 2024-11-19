import React from "react";

function Card() {
  return (
    <>
      <div className="card" style={{ width: "18rem" }}>
        <div className="card-body">
          <h5 className="card-title">Card title</h5>
          <a href="#" className="card-link">
            <h6 className="card-subtitle mb-2 text-body-secondary">
              Card subtitle
            </h6>
            <h6 className="card-subtitle mb-2 text-body-secondary">
              Card subtitle
            </h6>
            Card link
          </a>
        </div>
      </div>
    </>
  );
}

export default Card;
