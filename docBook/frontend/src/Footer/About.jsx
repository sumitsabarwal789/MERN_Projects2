import React from "react";
import { NavLink } from "react-router";

const AboutDocBook = () => {
  return (
    <section className="bg-gray-900 text-white p-6 mt-14">
      <div className="max-w-4xl mx-auto bg-gray-800 p-6 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6  bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
          About DocBook
        </h1>

        <h2 className="text-xl font-semibold mt-6">Who We Are</h2>
        <p>
          DocBook is a cutting-edge online platform that revolutionizes
          healthcare access by enabling users to book doctor appointments and
          consult with healthcare professionals from the comfort of their homes.
          Our goal is to bridge the gap between patients and doctors, making
          medical consultations more accessible, efficient, and seamless.
        </p>

        <h2 className="text-xl font-semibold mt-6">Our Mission</h2>
        <p>
          At DocBook, we believe that quality healthcare should be available to
          everyone, regardless of location. Our mission is to empower
          individuals with an easy-to-use digital platform that connects them
          with trusted medical professionals, ensuring timely consultations and
          improved health outcomes.
        </p>

        <h2 className="text-xl font-semibold mt-6">What We Offer</h2>
        <ul className="list-disc list-inside">
          <li>
            <strong>Online Doctor Appointments</strong> – Book appointments with
            qualified doctors at your convenience.
          </li>
          <li>
            <strong>Virtual Consultations</strong> – Speak to doctors through
            secure video calls from anywhere.
          </li>
          <li>
            <strong>Access to Medical Experts</strong> – Get professional
            medical advice from licensed healthcare providers.
          </li>
          <li>
            <strong>User-Friendly Experience</strong> – Simple and intuitive
            interface for hassle-free booking and consultations.
          </li>
          <li>
            <strong>Secure & Confidential</strong> – We prioritize data security
            and patient confidentiality.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-6">Why Choose DocBook?</h2>
        <ul className="list-disc list-inside">
          <li>
            <strong>Convenience</strong> – No more waiting in long queues;
            schedule appointments instantly.
          </li>
          <li>
            <strong>Flexibility</strong> – Access healthcare anytime, anywhere.
          </li>
          <li>
            <strong>Quality Healthcare</strong> – Verified doctors and
            specialists at your service.
          </li>
          <li>
            <strong>Affordable Care</strong> – Transparent pricing with no
            hidden charges.
          </li>
        </ul>

        <h2 className="text-xl font-semibold mt-6">
          Join Us in Transforming Healthcare
        </h2>
        <p>
          DocBook is committed to making healthcare more accessible and
          efficient. Whether you need a routine check-up or specialized
          consultation, we are here to connect you with the right healthcare
          professionals.
        </p>

        <h2 className="text-xl font-semibold mt-6">Get Started Today!</h2>
        <p>
          Visit our platform, book an appointment, and take control of your
          health with DocBook.
        </p>

        <p className="mt-6">
          <strong>For any inquiries, contact us at:</strong> support@docbook.com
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

export default AboutDocBook;
