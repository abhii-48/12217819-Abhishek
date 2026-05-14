

import axios from "axios";
import { Log, logger } from "../../src/logger.esm.js";

const API_BASE = "http://4.224.186.213/evaluation-service";


const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 8000,
  headers: { "Content-Type": "application/json" },
});


apiClient.interceptors.request.use(async (config) => {
  await Log(
    "frontend",
    "debug",
    "api",
    `→ ${config.method.toUpperCase()} ${config.url}`
  );
  return config;
});

apiClient.interceptors.response.use(
  async (response) => {
    await Log(
      "frontend",
      "info",
      "api",
      `← ${response.status} ${response.config.url}`
    );
    return response;
  },
  async (error) => {
    const status  = error.response?.status ?? "NO_RESPONSE";
    const url     = error.config?.url ?? "unknown";
    await Log(
      "frontend",
      "error",
      "api",
      `← ${status} error on ${url}: ${error.message}`
    );
    return Promise.reject(error);
  }
);




export async function fetchNotifications(params = {}) {
  await logger.info("frontend", "api", "Fetching notifications list");

  try {
    const response = await apiClient.get("/notifications", { params });
    return response.data;
  } catch (error) {
    await logger.error("frontend", "api", `fetchNotifications failed: ${error.message}`);
    throw error;
  }
}

/**
 * Fetch notifications filtered by type.
 *
 * @param {"Placement"|"Result"|"Event"} type
 * @param {number} limit
 */
export async function fetchNotificationsByType(type, limit = 10) {
  await Log("frontend", "info", "api", `Fetching "${type}" notifications`);

  try {
    const response = await apiClient.get("/notifications", {
      params: { notification_type: type, limit },
    });
    return response.data;
  } catch (error) {
    await Log(
      "frontend",
      "error",
      "api",
      `fetchNotificationsByType("${type}") failed: ${error.message}`
    );
    throw error;
  }
}




