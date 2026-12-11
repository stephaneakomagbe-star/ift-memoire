/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Palette du drapeau français
        bleu: { DEFAULT: "#0055A4", nuit: "#002654", clair: "#E8F0FA" },
        rouge: { DEFAULT: "#EF4135", fonce: "#C8281D" },
        fond: "#F6F8FB",
        // Anciens noms conservés pour les pages non modifiées
        marine: "#002654",
        ivoire: "#F6F8FB",
        dore: "#EF4135",
        "dore-fonce": "#C8281D",
        ardoise: "#5B6B82",
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(18px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        blink: { "0%,49%": { opacity: "1" }, "50%,100%": { opacity: "0" } },
        "stripe-in": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
      },
      animation: {
        "fade-up": "fade-up .8s ease-out both",
        blink: "blink 1s step-end infinite",
        "stripe-in": "stripe-in .9s ease-out both",
      },
    },
  },
  plugins: [],
};