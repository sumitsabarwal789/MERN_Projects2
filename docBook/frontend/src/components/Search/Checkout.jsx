import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router"; // Import useNavigate
import ThankYou from "../thankyou/ThankYou";

export default function Checkout() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate(); // Initialize navigate
  const amount = location.state?.amount || 500; // Safe fallback value
  const currency = "INR";
  const receiptId = "qwsaq1";

  // Automatically open modal when component loads
  useEffect(() => {
    setIsOpen(true);
  }, []);

  const closeModal = () => setIsOpen(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  const paymentHandler = async (e) => {
    e.preventDefault();

    if (!amount) {
      alert("Amount is required");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/api/order", {
        method: "POST",
        body: JSON.stringify({ amount, currency, receipt: receiptId }),
        headers: { "Content-Type": "application/json" },
      });

      const order = await response.json();
      console.log(order);

      const options = {
        key: "rzp_test_8kA5TtTfWJMWL0",
        amount: amount * 100,
        currency,
        name: "DocBook Corp",
        description: "Test Transaction",
        order_id: order.id,

        handler: async function (response) {
          navigate("/thanks", {
            state: { paymentId: response.razorpay_payment_id },
          });
          const validateRes = await fetch(
            "http://localhost:3000/api/order/validate",
            {
              method: "POST",
              body: JSON.stringify(response),
              headers: { "Content-Type": "application/json" },
            }
          );

          const jsonRes = await validateRes.json();
          // setTimeout(() => {
          //   navigate("/thanks");
          // }, 5000);
          console.log(jsonRes);
        },
        prefill: {
          name: "Web Dev Matrix",
          email: "webdevmatrix@example.com",
          contact: "9000000000",
        },
        notes: { address: "Razorpay Corporate Office" },
        theme: { color: "#16A34A" },
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on("payment.failed", (response) => {
        alert(`Payment failed! ${response.error.description}`);
      });
      rzp1.open();
    } catch (error) {
      console.error("Payment request failed", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900">
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full relative">
            <button
              onClick={() => navigate("/search")}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              ✖
            </button>

            <div className="text-center">
              <svg
                className="mx-auto mb-4 text-gray-400 w-12 h-12"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 11V6m0 8h.01M19 10a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
              <h3 className="text-lg font-normal text-gray-700">
                Are you sure you want to proceed?
              </h3>
              <div className="mt-5 flex justify-center space-x-3">
                <button
                  onClick={paymentHandler}
                  className="bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-800 transition"
                >
                  Yes, Proceed to Payment
                </button>

                <button
                  onClick={() => navigate("/search")}
                  className="bg-gray-300 text-gray-700 px-5 py-2.5 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>

              {/* {paymentId && (
                <div className="mt-4 text-center text-green-600 font-semibold ">
                  Payment ID: <span className="text-black">{paymentId}</span>
                  <ThankYou paymentId={paymentId} />
                </div>
              )} */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
