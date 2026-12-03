import { Link } from "react-router";
import { CardBody, CardContainer, CardItem } from "../ui/Card";

function ThreeDCardDemo2({ heading, image, description, to = "/blog" }) {
  return (
    <CardContainer containerClassName="h-full py-0" className="h-full w-full">
      <CardBody className="group/card relative flex h-full w-full flex-col rounded-2xl border border-white/10 bg-gray-800 p-4 transition-shadow hover:shadow-2xl hover:shadow-emerald-500/10">
        <CardItem translateZ="60" className="w-full">
          <img
            src={image}
            loading="lazy"
            className="aspect-[16/10] w-full rounded-xl object-cover group-hover/card:shadow-xl"
            alt={heading}
          />
        </CardItem>

        <CardItem
          as="h3"
          translateZ="40"
          className="mt-4 text-xl font-bold leading-snug text-white"
        >
          {heading}
        </CardItem>

        <CardItem
          as="p"
          translateZ="30"
          className="mt-2 w-full text-sm leading-relaxed text-neutral-300"
        >
          {description}
        </CardItem>

        {/* mt-auto keeps the buttons aligned across cards of different text length */}
        <div className="mt-auto pt-5">
          <CardItem
            translateZ={20}
            as={Link}
            to={to}
            className="inline-flex w-full items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-base font-medium text-white transition-colors duration-200 hover:bg-green-700"
          >
            Read more
            <svg
              className="ml-2 h-4 w-4"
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
