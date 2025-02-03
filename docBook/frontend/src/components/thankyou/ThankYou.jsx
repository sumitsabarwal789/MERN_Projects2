import React, { useState, useEffect } from "react";
import styled from "styled-components";

const ThankYou = () => {
  const [showConfetti, setShowConfetti] = useState(true); // State to control confetti visibility

  const generateConfetti = (numPieces) => {
    return Array.from({ length: numPieces }, (_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2000}ms`,
      animationDuration: `${Math.random() * 3000 + 2000}ms`,
    }));
  };

  const confettiPieces = generateConfetti(50);

  // Hide confetti after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfetti(false); // Hide the confetti
    }, 5000); // 5000ms = 5 seconds

    return () => clearTimeout(timer); // Clean up the timer on component unmount
  }, []);

  return (
    <StyledWrapper>
      <div className="results-summary-container">
        {showConfetti && (
          <div className="confetti">
            {confettiPieces.map(
              ({ id, left, animationDelay, animationDuration }) => (
                <div
                  key={id}
                  className="confetti-piece"
                  style={{
                    left,
                    animationDelay,
                    animationDuration,
                  }}
                />
              )
            )}
          </div>
        )}
        <div className="space-y-2 text-white">
          <h2 className="heading-primary text-center">Thank You!</h2>
          <p className="paragraph text-3xl font-bold">
            Your appointment has been Booked
          </p>
          <p className="paragraph">
            <span className="text-green-500 font-semibold text-lg">
              Patient No :
            </span>{" "}
            : 12
          </p>
          <p className="paragraph">
            {" "}
            <span className="text-green-500 font-semibold text-lg">
              Payment ID :
            </span>{" "}
            gghgfththdbghtr12343
          </p>
        </div>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  height: 100vh;
  margin: 0;
  padding: 0;
  background-color: rgb(17 24 39);
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;

  .results-summary-container {
    font-family: "Hanken Grotesk", sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 50px;
    border-radius: 50px;
    box-shadow: 10px 20px 20px rgba(22, 163, 74, 0.3);
    background-color: rgb(17 24 39);
    position: relative;
    z-index: 1;
    margin-top: -17%; /* This moves the "Thank You!" a little higher */
  }

  .heading-primary {
    font-size: 36px;
    font-weight: 600;
    color: #ffffff;
    background-image: linear-gradient(to right, #f7bb97, #dd5e89);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .confetti {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: flex-start;
    pointer-events: none;
    overflow: hidden;
    z-index: 1000;
  }

  .confetti-piece {
    position: absolute;
    width: 6px;
    height: 12px;
    background-color: hsl(39, 100%, 56%);
    opacity: 0;
    animation: makeItRain 4000ms infinite linear;
  }

  .confetti-piece:nth-child(odd) {
    background-color: hsl(0, 100%, 67%);
  }

  .confetti-piece:nth-child(even) {
    background-color: hsl(166, 100%, 37%);
  }

  @keyframes makeItRain {
    0% {
      opacity: 0;
      transform: translateY(-10px);
    }
    50% {
      opacity: 1;
    }
    100% {
      transform: translateY(100vh);
    }
  }
`;

export default ThankYou;
