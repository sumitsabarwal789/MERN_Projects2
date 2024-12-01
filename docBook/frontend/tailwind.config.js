/** @type {import('tailwindcss').Config} */
import flowbitePlugin from "flowbite/plugin";

export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Include React components
    "./node_modules/flowbite-react/**/*.{js,jsx,ts,tsx}", // Include Flowbite components
  ],
  theme: {
    extend: {},
  },
  plugins: [flowbitePlugin],
};
