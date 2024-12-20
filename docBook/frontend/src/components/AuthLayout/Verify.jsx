import React, { useState } from "react";

function Verify() {
  // State to hold OTP values
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  // Handle OTP input change
  const handleChange = (index, value) => {
    if (/^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Automatically move to the next input field
      if (value && index < otp.length - 1) {
        document.getElementById(`otp-input-${index + 1}`).focus();
      }
    }
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();
    const otpCode = otp.join("");
    console.log("Submitted OTP:", otpCode);

    // Add your verification logic here
  };

  return (
    <>
      <div className="relative ">
        <main className="relative min-h-screen flex flex-col justify-center bg-slate-50 overflow-hidden">
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 py-24">
            <div className="flex justify-center">
              <div className="max-w-md mx-auto text-center bg-white px-4 sm:px-8 py-10 rounded-xl shadow">
                <header className="mb-8">
                  <h1 className="text-2xl font-bold mb-1">
                    Mobile Phone Verification
                  </h1>
                  <p className="text-[15px] text-slate-500">
                    Enter the 4-digit verification code that was sent to your
                    phone number.
                  </p>
                </header>
                <form id="otp-form" onSubmit={handleSubmit}>
                  <div className="flex items-center justify-center gap-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-input-${index}`}
                        type="text"
                        className="w-14 h-14 text-center text-2xl font-extrabold text-slate-900 bg-slate-100 border border-transparent hover:border-slate-200 appearance-none rounded p-4 outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                      />
                    ))}
                  </div>
                  <div className="max-w-[260px] mx-auto mt-4">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center whitespace-nowrap rounded-lg bg-indigo-500 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-950/10 hover:bg-indigo-600 focus:outline-none focus:ring focus:ring-indigo-300 focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-300 transition-colors duration-150"
                    >
                      Verify Account
                    </button>
                  </div>
                </form>
                <div className="text-sm text-slate-500 mt-4">
                  Didn't receive code?{" "}
                  <a
                    className="font-medium text-indigo-500 hover:text-indigo-600"
                    href="#0"
                  >
                    Resend
                  </a>
                </div>
              </div>
            </div>
          </div>
        </main>
        <footer className="absolute left-6 right-6 md:left-12 md:right-auto bottom-4 md:bottom-8 text-center md:text-left">
          <a
            className="text-xs text-slate-500 hover:underline"
            href="https://cruip.com"
          >
            &copy;Cruip - Tailwind CSS templates
          </a>
        </footer>
      </div>
    </>
  );
}

export default Verify;
