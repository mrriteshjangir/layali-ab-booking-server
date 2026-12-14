/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  setupFiles: ["<rootDir>/src/tests/setup-env.cjs"],
  moduleNameMapper: {
    "^@src/(.*)$": "<rootDir>/src/$1"
  },
  testMatch: ["**/*.spec.ts", "**/*.test.ts"],
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { isolationModules: true }],
  },
};
