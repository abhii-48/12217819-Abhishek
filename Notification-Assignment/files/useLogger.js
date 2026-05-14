
import { useCallback } from "react";
import { Log, logger } from "../../src/logger.esm.js";
export function useLogger(defaultPackage = "component") {
  // Memoised so the function reference stays stable across renders
  const log = useCallback(
    (level, message) => Log("frontend", level, defaultPackage, message),
    [defaultPackage]
  );

  return {
    log,
    logDebug: (msg) => log("debug", msg),
    logInfo:  (msg) => log("info",  msg),
    logWarn:  (msg) => log("warn",  msg),
    logError: (msg) => log("error", msg),
    logFatal: (msg) => log("fatal", msg),
  };
}

