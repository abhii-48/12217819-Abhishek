

const { Log, logger } = require("../../src/logger");



async function getNotifications(queryParams) {
  // Log that the handler started
  await Log("backend", "info", "middleware", "getNotifications handler invoked");

  // Simulate a type-check failure
  if (typeof queryParams.limit !== "number") {
    await Log(
      "backend",
      "error",
      "middleware",
      "received string, expected bool"          // exact company example
    );
    return { error: "limit must be a number" };
  }

  // Simulate reaching a database
  try {
    // --- imagine DB call here ---
    await Log("backend", "debug", "utils", "DB query executed successfully");
    return { notifications: [] };
  } catch (dbError) {
    // Log a fatal DB failure
    await Log(
      "backend",
      "fatal",
      "utils",
      "Critical database connection failure."   // exact company example
    );
    throw dbError;
  }
}



(async () => {
  console.log("\n=== Backend Logger Examples ===\n");

  // 1. Exact company-required examples
  await Log("backend", "error", "middleware", "received string, expected bool");
  await Log("backend", "fatal", "utils",      "Critical database connection failure.");

  // 2. Using the shortcut helpers
  await logger.info("backend",  "config",     "App config loaded successfully");
  await logger.warn("backend",  "auth",       "JWT token is about to expire");
  await logger.debug("backend", "middleware", "Incoming request headers validated");

  // 3. Calling our handler — wrong type triggers an error log
  await getNotifications({ limit: "ten" });

  console.log("\n=== Done ===\n");
})();
