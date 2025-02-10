import React from "react";

function BlogCard({ heading = "Default Title", image = "", description = "" }) {
  return (
    <div className="w-full max-w-3xl bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700 mb-8 shadow-md hover:shadow-lg transition-shadow mx-auto">
      <a href="#">
        <img
          className="rounded-t-lg w-full h-72 md:h-80 lg:h-96 object-cover"
          src={image}
          alt={heading}
        />
      </a>
      <div className="p-4 md:p-6">
        <a href="#">
          <h5 className="mb-2 text-xl md:text-2xl lg:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {heading}
          </h5>
        </a>
        <p className="mb-3 text-base md:text-lg font-normal text-gray-700 dark:text-gray-400">
          {description}
        </p>
      </div>
    </div>
  );
}

export default BlogCard;
