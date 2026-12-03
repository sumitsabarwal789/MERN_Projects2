import { useEffect, useState } from "react";
import { ImCheckmark } from "react-icons/im";
import { NavLink } from "react-router";
import styles from "./Home.module.css";
import ThreeDCardDemo2 from "./TestCard";

const HEADING_LEAD = "Simplifying Healthcare for ";
const HEADING_ACCENT = "You";
const HEADING = HEADING_LEAD + HEADING_ACCENT;

// Types the heading out letter by letter, so it never gets cut off and wraps on small screens.
function TypingHeading() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= HEADING.length) return;
    const id = setTimeout(() => setCount((c) => c + 1), 70);
    return () => clearTimeout(id);
  }, [count]);

  const lead = HEADING_LEAD.slice(0, count);
  const accent = HEADING_ACCENT.slice(0, Math.max(0, count - HEADING_LEAD.length));

  return (
    <h2
      aria-label={HEADING}
      className="text-center text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
    >
      <span aria-hidden="true">
        <span className="bg-gradient-to-b from-neutral-50 to-neutral-400 bg-clip-text text-transparent">
          {lead}
        </span>
        <span className="text-green-500">{accent}</span>
        <span className={styles.caret} />
      </span>
    </h2>
  );
}

function Home() {
  return (
    <>
      <section className="flex pb-6 pt-20">
        <div className="py-8  max-w-screen-xl  lg:py-16 lg:pl-20">
          <div className="flex justify-center md:hidden pb-10">
            <img src="/logo.png" alt="" srcSet="" />
          </div>
          <h1 className="mb-4 text-4xl md:text-5xl lg:text-6xl font-extrabold bg-clip-text tracking-tight leading-none text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50 text-center md:text-start">
            Your health simplified
          </h1>
          <p className="mb-8 text-lg font-normal  lg:text-xl   text-white">
            Find the right <span className="font-bold">doctor, {""}</span>
            Book appointments instantly, Health made hassle-free with DocBook.
          </p>
          <div className="check-list pb-10  space-y-3">
            <p className="flex text-white ">
              <ImCheckmark className="text-green-600 mx-2 mt-1" /> Schedule
              appointments anytime, anywhere.
            </p>
            <p className="flex text-white  ">
              {" "}
              <ImCheckmark className="text-green-600 mx-2  mt-1" />
              Avoid waiting in long queues.
            </p>
            <p className="flex text-white  ">
              <ImCheckmark className="text-green-600 mx-2 mt-1" />
              Access top doctors near you.
            </p>
            <p className="flex text-white  ">
              <ImCheckmark className="text-green-600 mx-2 mt-1" />
              Get reminders for appointments.
            </p>
          </div>
          <div className="flex flex-col space-y-4 sm:flex-row  sm:space-y-0">
            <NavLink
              to={"/search"}
              className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-green-600 rounded-lg shadow-md transition-all duration-300 hover:bg-green-800 focus:ring-4 focus:ring-green-900"
            >
              Book Now
              <svg
                className="w-3.5 h-3.5 ms-2 rtl:rotate-180"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M1 5h12m0 0L9 1m4 4L9 9"
                />
              </svg>
            </NavLink>
          </div>
        </div>
        <div className="hidden md:block pt-0 md:pt-20 lg:pt-10">
          <img src="/logo.png" alt="" srcSet="" />
        </div>
      </section>

      <hr className="h-px  bg-gray-200 border-0 dark:bg-gray-700" />

      <div className="my-12 flex justify-center px-2">
        <TypingHeading />
      </div>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ThreeDCardDemo2
          heading="Variety of Hospitals to choose from"
          image="/image2.jpg"
          description="From multi-specialty and private hospitals to specialised centres for cardiology, oncology and more, compare your options and pick the care that fits you."
        />
        <ThreeDCardDemo2
          heading="Availability of Doctors all over India"
          image="/image1.png"
          description="Find qualified doctors across specialties in cities and smaller towns alike, see their timings and fees, and book a slot in a few clicks."
        />
        <ThreeDCardDemo2
          heading="Consult a Doctor online at ease anytime"
          image="/image3.jpg"
          description="Busy? No problem. Start a private one-on-one video consultation with a doctor from home, with no travel and no waiting room."
        />
      </section>
    </>
  );
}

export default Home;
