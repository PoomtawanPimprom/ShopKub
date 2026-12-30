import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
  	extend: {
		fontFamily: {
		  noto: ["Noto Sans Thai", "sans-serif"],
		},

  		backgroundImage: {
  			'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
  			'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))'
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			brand: 'hsl(var(--brand))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		// Every animation uses these; the values are in src/app/globals.css.
  		transitionDuration: {
  			DEFAULT: 'var(--motion-fast)',
  			fast: 'var(--motion-fast)',
  			base: 'var(--motion-base)',
  			slow: 'var(--motion-slow)'
  		},
  		transitionTimingFunction: {
  			DEFAULT: 'var(--ease-enter)',
  			enter: 'var(--ease-enter)',
  			exit: 'var(--ease-exit)'
  		},
  		keyframes: {
  			appear: { from: { opacity: '0', transform: 'translateY(8px)' } },
  			fade: { from: { opacity: '0' } },
  			pop: { from: { transform: 'scale(0.6)' } }
  		},
  		// `backwards` only: a transform that stays would move the fixed dialogs inside.
  		animation: {
  			appear: 'appear var(--motion-slow) var(--ease-enter) backwards',
  			fade: 'fade var(--motion-base) var(--ease-enter) backwards',
  			pop: 'pop var(--motion-base) var(--ease-enter)'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
