/**
 * Vitest Setup File
 *
 * Runs before all test suites. Configures global test utilities,
 * imports testing-library matchers, and sets up any shared mocks.
 */

// TODO: Import @testing-library/jest-dom matchers once the package is installed
// import "@testing-library/jest-dom/vitest";

// TODO: Set up global mocks for:
// - fetch (use msw or vitest mock)
// - Next.js router (useRouter, usePathname, etc.)
// - localStorage

// TODO: Configure test database connection (if integration tests are needed)
// TODO: Add global cleanup / afterEach hooks

/**
 * Suppress console.error and console.warn in tests unless debugging.
 * Remove or adjust these if you need to see warnings during test runs.
 */
if (process.env.SUPPRESS_TEST_LOGS !== "false") {
  // Uncomment the lines below to suppress noisy output:
  // const originalError = console.error;
  // console.error = (...args: unknown[]) => {
  //   if (typeof args[0] === "string" && args[0].includes("Warning:")) return;
  //   originalError(...args);
  // };
}

export {};
