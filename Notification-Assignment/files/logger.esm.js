

import axios from "axios";



const LOG_API_URL = "http://4.224.186.213/evaluation-service/notifications";

const VALID_STACKS   = ["backend", "frontend"];
const VALID_LEVELS   = ["debug", "info", "warn", "error", "fatal"];
const FRONTEND_ONLY_PACKAGES = ["api", "component", "hook", "page", "state", "style"];
const COMMON_PACKAGES        = ["auth", "config", "middleware", "utils"];
const ALL_VALID_PACKAGES     = [...FRONTEND_ONLY_PACKAGES, ...COMMON_PACKAGES];


function validateLogParams(stack, level, pkg, message) {
  if (!stack || !level || !pkg || !message)
    return { valid: false, error: "All four arguments are required" };

  if ([stack, level, pkg, message].some((v) => typeof v !== "string"))
    return { valid: false, error: "All arguments must be strings" };

  if (!VALID_STACKS.includes(stack))
    return { valid: false, error: `Invalid stack "${stack}". Allowed: ${VALID_STACKS.join(", ")}` };

  if (!VALID_LEVELS.includes(level))
    return { valid: false, error: `Invalid level "${level}". Allowed: ${VALID_LEVELS.join(", ")}` };

  if (!ALL_VALID_PACKAGES.includes(pkg))
    return { valid: false, error: `Invalid package "${pkg}". Allowed: ${ALL_VALID_PACKAGES.join(", ")}` };

  if (stack === "backend" && FRONTEND_ONLY_PACKAGES.includes(pkg))
    return { valid: false, error: `Package "${pkg}" is frontend-only` };

  return { valid: true, error: null };
}


export async function Log(stack, level, pkg, message) {
  const validation = validateLogParams(stack, level, pkg, message);
  if (!validation.valid) {
    console.warn(`[Logger] ${validation.error}`);
    return { success: false, error: validation.error };
  }

  const logPayload = { stack, level, package: pkg, message };

  try {
    const response = await axios.post(LOG_API_URL, logPayload, {
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });

    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${stack.toUpperCase()}] [${level.toUpperCase()}] [${pkg}] ${message}`);

    return { success: true, data: response.data };
  } catch (error) {
    if (error.response) {
      const errMsg = `Log API error ${error.response.status}: ${JSON.stringify(error.response.data)}`;
      console.error(`[Logger] ${errMsg}`);
      return { success: false, error: errMsg };
    }
    if (error.request) {
      const errMsg = "Log API did not respond";
      console.error(`[Logger] ${errMsg}`);
      return { success: false, error: errMsg };
    }
    const errMsg = `Logger internal error: ${error.message}`;
    console.error(`[Logger] ${errMsg}`);
    return { success: false, error: errMsg };
  }
}


export const logger = {
  debug: (stack, pkg, message) => Log(stack, "debug", pkg, message),
  info:  (stack, pkg, message) => Log(stack, "info",  pkg, message),
  warn:  (stack, pkg, message) => Log(stack, "warn",  pkg, message),
  error: (stack, pkg, message) => Log(stack, "error", pkg, message),
  fatal: (stack, pkg, message) => Log(stack, "fatal", pkg, message),
};

export { validateLogParams };
