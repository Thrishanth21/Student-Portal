import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTypescript,
  { ignores: ["scripts/receiver.js", ".next-build/**"] },
  { rules: { "@next/next/no-html-link-for-pages": "off", "react-hooks/set-state-in-effect": "off" } },
];

export default config;
