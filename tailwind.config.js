/** @type {import('tailwindcss').Config} */
export default {
	content: [
	  "./index.html",
	  "./src/**/*.{js,ts,jsx,tsx}",
	],
	theme: {
	  extend: {
		colors: {
		  // Blueprint dark theme colors
		  dark: {
			1: '#10161a',
			2: '#1c2127',
			3: '#252a31',
			4: '#30404d',
			5: '#394b59',
		  },
		  blue: {
			blueprint: '#48aff0',
		  },
		  green: {
			blueprint: '#0f9960',
		  },
		  orange: {
			blueprint: '#f29d49',
		  },
		  red: {
			blueprint: '#db3737',
		  },
		},
	  },
	},
	plugins: [],
  }