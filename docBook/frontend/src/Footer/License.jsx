import React from "react";
import { NavLink } from "react-router";

const Licensing = () => {
  return (
    <section className="bg-gray-900 text-white p-6 mt-14">
      <div className="max-w-4xl mx-auto bg-gray-800 p-6 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6  bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
          DocBook License Agreement
        </h1>
        <p className="text-sm text-gray-400 text-center mb-6">
          Last Updated: February 8, 2025
        </p>

        <p>
          Welcome to <strong>DocBook</strong>! This Licensing Agreement
          ("Agreement") governs the use of our platform and services, including
          doctor appointment booking and online consultations. By using DocBook,
          you agree to comply with this Agreement. If you do not agree, please
          do not use our services.
        </p>

        <h2 className="text-xl font-semibold mt-6">1. License Grant</h2>
        <p>
          DocBook grants you a limited, non-exclusive, non-transferable, and
          revocable license to access and use our platform for personal,
          non-commercial purposes in accordance with this Agreement and our
          Terms of Service.
        </p>

        <h2 className="text-xl font-semibold mt-6">2. Restrictions</h2>
        <ul className="list-disc list-inside">
          <li>
            Modify, distribute, or create derivative works based on DocBook's
            platform or content.
          </li>
          <li>Sell, rent, lease, or sublicense any part of our services.</li>
          <li>
            Use automated scripts, bots, or scraping technologies to collect
            data from our platform.
          </li>
          <li>
            Reverse-engineer, decompile, or disassemble any part of our
            software.
          </li>
          <li>
            Use DocBook in any unlawful manner, including violating medical
            regulations or privacy laws.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-6">
          3. Intellectual Property Rights
        </h2>
        <ul className="list-disc list-inside">
          <li>
            All content on DocBook, including logos, trademarks, software, text,
            graphics, and data, is the property of DocBook or its licensors and
            is protected by intellectual property laws.
          </li>
          <li>
            Users may not use DocBook’s trademarks, brand elements, or
            copyrighted materials without prior written permission.
          </li>
          <li>
            Healthcare providers retain ownership of their medical advice, but
            DocBook holds a license to display and transmit it on the platform.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-6">
          4. Third-Party Licenses & Integrations
        </h2>
        <p>
          DocBook may integrate with third-party services (e.g., payment
          gateways, video consultation tools). These third parties have their
          own licensing terms, and your use of their services is subject to
          their policies.
        </p>

        <h2 className="text-xl font-semibold mt-6">
          5. Termination of License
        </h2>
        <p>
          DocBook reserves the right to revoke your license and restrict access
          to our services if you violate this Agreement or engage in prohibited
          activities.
        </p>

        <h2 className="text-xl font-semibold mt-6">
          6. Disclaimers & Limitations
        </h2>
        <ul className="list-disc list-inside">
          <li>
            DocBook provides a technology platform for booking doctor
            appointments and online consultations. We do not provide medical
            services.
          </li>
          <li>
            We make no guarantees regarding the accuracy, completeness, or
            reliability of medical advice provided by healthcare providers.
          </li>
          <li>
            DocBook is not liable for any damages resulting from the use or
            inability to use our platform.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-6">
          7. Updates to This Agreement
        </h2>
        <p>
          We may update this Licensing Agreement from time to time. Continued
          use of the platform after updates constitutes acceptance of the new
          terms.
        </p>

        <h2 className="text-xl font-semibold mt-6">8. Contact Us</h2>
        <p>For any licensing-related inquiries, please contact us at:</p>
        <p>
          <strong>Email:</strong> licensing@docbook.com
        </p>
        <p>
          <strong>Address:</strong> [Your Company Address]
        </p>

        <p className="mt-6">
          By using DocBook, you agree to this Licensing Agreement. If you do not
          agree, please discontinue using our services.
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

export default Licensing;
