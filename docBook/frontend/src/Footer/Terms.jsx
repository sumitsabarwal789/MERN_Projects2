import React, { useState } from "react";
import { NavLink } from "react-router";

const Terms = () => {
  const [lastUpdated, setLastUpdated] = useState("08-02-2025");
  return (
    <section className="bg-gray-900">
      <div className="max-w-4xl mx-auto p-6 bg-gray-900 text-white shadow-lg rounded-lg">
        <h1 className="text-3xl font-bold text-center mb-6  bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
          Terms and Conditions
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Last Updated: {lastUpdated}
        </p>

        <p>
          Welcome to <strong>DocBook</strong>! These Terms and Conditions
          ("Terms") govern your access to and use of DocBook's website and
          services. By using our platform, you agree to comply with these Terms.
          If you do not agree, please do not use our services.
        </p>

        <h2 className="text-xl font-semibold mt-4">1. Acceptance of Terms</h2>
        <p>
          By accessing or using <strong>DocBook</strong>, you acknowledge that
          you have read, understood, and agreed to be bound by these Terms and
          our Privacy Policy.
        </p>

        <h2 className="text-xl font-semibold mt-4">2. Services Provided</h2>
        <ul className="list-disc list-inside">
          <li>Book doctor appointments online</li>
          <li>Consult doctors via virtual consultations</li>
          <li>Access health-related information</li>
        </ul>
        <p>
          We do not provide medical advice or emergency medical services.
          Consult a qualified healthcare provider for medical emergencies.
        </p>

        <h2 className="text-xl font-semibold mt-4">3. User Eligibility</h2>
        <p>
          You must be at least <strong>18 years old</strong> to use our
          services. If you are under 18, you must use our platform under the
          supervision of a parent or legal guardian.
        </p>

        <h2 className="text-xl font-semibold mt-4">4. Account Registration</h2>
        <ul className="list-disc list-inside">
          <li>Provide accurate and complete information</li>
          <li>Keep your login credentials confidential</li>
          <li>Notify us immediately of any unauthorized use of your account</li>
        </ul>

        <h2 className="text-xl font-semibold mt-4">5. User Responsibilities</h2>
        <ul className="list-disc list-inside">
          <li>Use our platform only for lawful purposes</li>
          <li>Not impersonate another person or misrepresent information</li>
          <li>Not disrupt the website’s functionality</li>
        </ul>

        <h2 className="text-xl font-semibold mt-4">6. Doctor Consultations</h2>
        <ul className="list-disc list-inside">
          <li>
            The information provided by doctors is for guidance only and does
            not replace an in-person consultation.
          </li>
          <li>
            DocBook is not responsible for the accuracy of medical advice
            provided by doctors.
          </li>
          <li>
            Users are responsible for following up with their healthcare
            providers as needed.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-4">7. Payments & Refunds</h2>
        <ul className="list-disc list-inside">
          <li>Payment is required at the time of booking an appointment.</li>
          <li>
            Refunds may be issued as per our{" "}
            <strong>Cancellation & Refund Policy</strong>.
          </li>
          <li>
            DocBook is not responsible for additional charges imposed by payment
            providers.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-4">8. Cancellation Policy</h2>
        <ul className="list-disc list-inside">
          <li>
            Users can cancel an appointment within a specified time to receive a
            refund (if applicable).
          </li>
          <li>
            If a doctor cancels, users may reschedule or request a refund.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-4">9. Privacy Policy</h2>
        <p>
          Your personal and health information is handled according to our{" "}
          <strong>Privacy Policy</strong>. By using our services, you consent to
          the collection and use of your data as described therein.
        </p>

        <h2 className="text-xl font-semibold mt-4">
          10. Limitation of Liability
        </h2>
        <ul className="list-disc list-inside">
          <li>
            DocBook is not liable for any medical advice provided by doctors.
          </li>
          <li>Technical issues disrupting service availability.</li>
          <li>Any unauthorized access to your account.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-4">
          11. Termination of Services
        </h2>
        <p>
          DocBook reserves the right to suspend or terminate your account if you
          violate these Terms.
        </p>

        <h2 className="text-xl font-semibold mt-4">12. Changes to Terms</h2>
        <p>
          We may update these Terms at any time. Continued use of the platform
          after changes constitutes acceptance of the new Terms.
        </p>

        <h2 className="text-xl font-semibold mt-4">13. Governing Law</h2>
        <p>These Terms are governed by the laws of [Your Country/State].</p>

        <h2 className="text-xl font-semibold mt-4">14. Contact Us</h2>
        <p>
          For any questions regarding these Terms, please contact us at{" "}
          <strong>support@docbook.com</strong>.
        </p>
        <div className="mt-8">
          <NavLink
            to={"/"}
            className="text-white bg-green-600 font-bold px-4 py-2 rounded-lg"
          >
            Go Back
          </NavLink>
        </div>
      </div>
    </section>
  );
};

export default Terms;
