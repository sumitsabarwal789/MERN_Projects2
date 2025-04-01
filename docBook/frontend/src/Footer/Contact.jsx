import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
} from "react-icons/fa";
import { NavLink } from "react-router";

const ContactUs = () => {
  return (
    <div className="bg-gray-900 py-10 px-6 md:px-12 lg:px-24 pt-28 h-screen ">
      <div className="max-w-3xl mx-auto  p-8 rounded-2xl shadow-lg bg-gray-900 border border-gray-600">
        <h1 className="text-3xl font-bold text-center mb-6  bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
          Contact Us
        </h1>

        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <FaMapMarkerAlt className="text-green-600 text-xl" />
            <p className="text-gray-300">
              ICFAI University, Malki Shillong, Meghalaya, 793001
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <FaPhoneAlt className="text-green-600 text-xl" />
            <p className="text-gray-300">+91 1234567890</p>
          </div>

          <div className="flex items-center space-x-4">
            <FaEnvelope className="text-green-600 text-xl" />
            <p className="text-gray-300">support@docbook.com</p>
          </div>

          <div className="text-gray-300">
            <p>
              <strong>Support Hours:</strong>
            </p>
            <p>Monday - Friday: 9:00 AM - 6:00 PM (EST)</p>
            <p>Saturday - Sunday: 10:00 AM - 4:00 PM (EST)</p>
          </div>

          <div className="flex justify-center space-x-6 text-green-600 text-2xl ">
            <a href="#" aria-label="Facebook" className="hover:scale-x-110">
              <FaFacebook />
            </a>
            <a
              href="https://github.com/sumitsabarwal789"
              aria-label="Twitter"
              className="hover:scale-x-110"
            >
              <FaTwitter />
            </a>
            <a
              href="https://www.instagram.com/_sumit_sabarwal_?igsh=eTF5YzN3ZGx5MnY%3D&utm_source=qr"
              aria-label="Instagram"
              className="hover:scale-x-110"
            >
              <FaInstagram />
            </a>
            <a
              href="https://www.linkedin.com/in/sumit-singh-202b52270?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app
"
              aria-label="LinkedIn"
              className="hover:scale-x-110"
            >
              <FaLinkedin />
            </a>
          </div>

          <div className="text-center mt-2">
            <NavLink
              to={"/search"}
              className="bg-green-600 text-white px-6 py-3 rounded-full shadow-md hover:bg-green-700 transition"
            >
              Book an Appointment
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
