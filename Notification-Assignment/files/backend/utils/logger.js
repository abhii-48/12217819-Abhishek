

const axios = require("axios"); // works in Node; swap for import in ESM/React

// ── 1.  CONSTANTS ────────────────────────────────────────────

/** The central log-ingestion endpoint */
const LOG_API_URL =
  "http://4.224.186.213/evaluation-service/logs";

/** Every value that is valid for the "stack" field */
const VALID_STACKS = ["backend", "frontend"];

/** Every value that is valid for the "level" field */
const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];

/**
 * Package names that are only meaningful on the frontend.
 * (api, component, hook, page, state, style)
 */
const FRONTEND_ONLY_PACKAGES = [
  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",
];

/**
 * Package names that make sense on BOTH stacks.
 * (auth, config, middleware, utils)
 */
const COMMON_PACKAGES = ["auth", "config", "middleware", "utils"];

/** All allowed package names combined */
const ALL_VALID_PACKAGES = [...FRONTEND_ONLY_PACKAGES, ...COMMON_PACKAGES];

// ── 2.  VALIDATION HELPER ────────────────────────────────────

/**
 * Validates the four Log() arguments before we hit the network.
 *
 * @param {string} stack   - "backend" | "frontend"
 * @param {string} level   - "debug" | "info" | "warn" | "error" | "fatal"
 * @param {string} pkg     - one of the allowed package names
 * @param {string} message - free-form log message
 * @returns {{ valid: boolean, error: string|null }}
 */
function validateLogParams(stack, level, pkg, message) {
  // All four arguments are required
  if (!stack || !level || !pkg || !message) {
    return {
      valid: false,
      error:
        "All four arguments are required: Log(stack, level, package, message)",
    };
  }

  // Values must be lowercase strings
  if (
    typeof stack !== "string" ||
    typeof level !== "string" ||
    typeof pkg !== "string" ||
    typeof message !== "string"
  ) {
    return { valid: false, error: "All arguments must be strings" };
  }

  if (stack !== stack.toLowerCase()) {
    return { valid: false, error: `stack must be lowercase. Got: "${stack}"` };
  }

  if (level !== level.toLowerCase()) {
    return { valid: false, error: `level must be lowercase. Got: "${level}"` };
  }

  if (pkg !== pkg.toLowerCase()) {
    return {
      valid: false,
      error: `package must be lowercase. Got: "${pkg}"`,
    };
  }

  // Check stack
  if (!VALID_STACKS.includes(stack)) {
    return {
      valid: false,
      error: `Invalid stack "${stack}". Allowed: ${VALID_STACKS.join(", ")}`,
    };
  }

  // Check level
  if (!VALID_LEVELS.includes(level)) {
    return {
      valid: false,
      error: `Invalid level "${level}". Allowed: ${VALID_LEVELS.join(", ")}`,
    };
  }

  // Check package exists at all
  if (!ALL_VALID_PACKAGES.includes(pkg)) {
    return {
      valid: false,
      error: `Invalid package "${pkg}". Allowed: ${ALL_VALID_PACKAGES.join(", ")}`,
    };
  }

  // Frontend-only packages cannot be used on the backend
  if (stack === "backend" && FRONTEND_ONLY_PACKAGES.includes(pkg)) {
    return {
      valid: false,
      error: `Package "${pkg}" is frontend-only and cannot be used with stack "backend"`,
    };
  }

  return { valid: true, error: null };
}

// ── 3.  CORE Log() FUNCTION ──────────────────────────────────

/**
 * Log() — Send a structured log entry to the evaluation-service API.
 *
 * Usage:
 *   Log("backend", "error",  "handler", "received string, expected bool")
 *   Log("frontend", "info",  "component", "NotificationCard mounted")
 *   Log("backend", "fatal",  "db",      "Critical database connection failure.")
 *
 * @param {string} stack   - Which side is logging: "backend" or "frontend"
 * @param {string} level   - Severity: "debug" | "info" | "warn" | "error" | "fatal"
 * @param {string} pkg     - The package/module responsible for the log
 * @param {string} message - Human-readable description of the event
 * @returns {Promise<{ success: boolean, data?: any, error?: string }>}
 */
async function Log(stack, level, pkg, message) {
  // ── Step 1: Validate inputs before touching the network
  const validation = validateLogParams(stack, level, pkg, message);

  if (!validation.valid) {
    // Never throw — callers should never crash because of a bad log call.
    // Print a warning locally and bail out gracefully.
    console.warn(`[Logger] Validation failed: ${validation.error}`);
    return { success: false, error: validation.error };
  }

  // ── Step 2: Build the exact request body the API expects
  const logPayload = {
    stack: stack,       // e.g. "backend"
    level: level,       // e.g. "error"
    package: pkg,       // e.g. "handler"
    message: message,   // e.g. "received string, expected bool"
  };

  // ── Step 3: POST to the evaluation-service
  try {
    const response = await axios.post(LOG_API_URL, logPayload, {
      headers: {
        "Content-Type": "application/json",
        // The route is protected — add your auth token here if required:
        // "Authorization": `Bearer ${process.env.LOG_API_TOKEN}`,
      },
      // Don't let a slow log server hang the application
      timeout: 5000,
    });

    // ── Step 4: Echo the log to the local console as well (helpful in dev)
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] [${stack.toUpperCase()}] [${level.toUpperCase()}] [${pkg}] ${message}`
    );

    return { success: true, data: response.data };
  } catch (error) {
    // ── Step 5: Handle network / API errors without crashing the caller

    if (error.response) {
      // The server replied with a non-2xx status code
      const errMsg = `Log API error ${error.response.status}: ${JSON.stringify(
        error.response.data
      )}`;
      console.error(`[Logger] ${errMsg}`);
      return { success: false, error: errMsg };
    }

    if (error.request) {
      // The request was sent but no response came back (network issue / timeout)
      const errMsg = "Log API did not respond (network issue or timeout)";
      console.error(`[Logger] ${errMsg}`);
      return { success: false, error: errMsg };
    }

    // Something else went wrong (e.g. bad axios config)
    const errMsg = `Logger internal error: ${error.message}`;
    console.error(`[Logger] ${errMsg}`);
    return { success: false, error: errMsg };
  }
}

// ── 4.  CONVENIENCE SHORTCUTS ────────────────────────────────
//
//  These thin wrappers let callers skip repeating the level each time.
//  Example:  logger.error("backend", "db", "Connection lost")
//

const logger = {
  debug: (stack, pkg, message) => Log(stack, "debug", pkg, message),
  info:  (stack, pkg, message) => Log(stack, "info",  pkg, message),
  warn:  (stack, pkg, message) => Log(stack, "warn",  pkg, message),
  error: (stack, pkg, message) => Log(stack, "error", pkg, message),
  fatal: (stack, pkg, message) => Log(stack, "fatal", pkg, message),
};

// ── 5.  EXPORTS ──────────────────────────────────────────────

module.exports = { Log, logger, validateLogParams };
