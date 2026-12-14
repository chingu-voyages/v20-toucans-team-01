import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  globalCss: {
    "html, body": {
      backgroundColor: "white",
      color: "gray.800",
      fontFamily: "body",
      lineHeight: "1.5",
    },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: '"Inter", sans-serif' },
        body: { value: '"Inter", sans-serif' },
        mono: {
          value: '"Aleo", "Roboto Slab", "Courier New", Courier, monospace',
        },
      },
      colors: {
        facebook: {
          50: { value: "#E8F4F9" },
          100: { value: "#D9DEE9" },
          200: { value: "#B7C2DA" },
          300: { value: "#6482C0" },
          400: { value: "#4267B2" },
          500: { value: "#385898" },
          600: { value: "#314E89" },
          700: { value: "#29487D" },
          800: { value: "#223B67" },
          900: { value: "#1E355B" },
        },
      },
    },
  },
});

const system = createSystem(defaultConfig, config);
export default system;
