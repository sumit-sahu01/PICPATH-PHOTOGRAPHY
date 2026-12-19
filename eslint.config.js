import globals from "globals";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";
export default [
  {
    files: ["src/**/*.{js,jsx}", "backend/**/*.js"],
    plugins: { react, hooks },
    languageOptions: {
      globals: { ...globals.node, ...globals.browser, db: "readonly" },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      "no-undef": "error",
      "no-dupe-keys": "error",
      "react/jsx-no-undef": "error",
      "hooks/rules-of-hooks": "error",
    },
  },
];
