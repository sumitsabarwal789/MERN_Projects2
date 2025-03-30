import React from "react";
import { CardBody, CardContainer, CardItem } from "../ui/Card";
import { Link, NavLink } from "react-router";

function ThreeDCardDemo2({ heading, image, description }) {
  const truncateText = (text, limit) => {
    if (!text || text.length <= limit) return text;
    const truncated = text.substring(0, limit);
    return truncated.substring(0, truncated.lastIndexOf(" ")) + "...";
  };
  return (
    <CardContainer className="inter-var">
      <CardBody className="bg-gray-50 relative group/card  hover:shadow-2xl hover:shadow-emerald-500/[0.1] dark:bg-gray-800 dark:border-white/[0.2] border-black/[0.1] w-auto h-auto rounded-xl p-3 border  ">
        <CardItem translateZ="100" className="w-full ">
          <img
            src={image}
            height="1000"
            width="1000"
            className="h-40 w-full object-cover rounded-xl group-hover/card:shadow-xl"
            alt="thumbnail"
          />
        </CardItem>
        <CardItem
          translateZ="50"
          className="text-xl font-bold text-neutral-600 dark:text-white mt-3"
        >
          {heading}
        </CardItem>
        <CardItem
          as="p"
          translateZ="60"
          className="text-neutral-500 text-sm max-w-sm mt-2 dark:text-neutral-300"
        >
          {truncateText(description, 150)}
        </CardItem>
        <div className="flex justify-between items-center mt-3 ">
          <CardItem
            translateZ={20}
            as={Link}
            to={"/blog"}
            className="inline-flex items-center justify-center px-4 py-2 text-base font-medium text-white bg-green-600 rounded-lg hover:bg-green-800 transition-colors duration-200 w-full"
          >
            Read more
            <svg
              className="w-4 h-4 ml-2"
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
          </CardItem>
        </div>
      </CardBody>
    </CardContainer>
  );
}

export default ThreeDCardDemo2;
