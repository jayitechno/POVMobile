const colors = require('./src/components/ui/colors');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter'],
        'metropolis-light': ['Metropolis-Light'],
        'metropolis-regular': ['Metropolis-Regular'],
        'metropolis-medium': ['Metropolis-Medium'],
        'metropolis-semibold': ['Metropolis-SemiBold'],
        'metropolis-bold': ['Metropolis-Bold'],
        'metropolis-extrabold': ['Metropolis-ExtraBold'],
      },
      colors,
    },
  },
  plugins: [],
};
