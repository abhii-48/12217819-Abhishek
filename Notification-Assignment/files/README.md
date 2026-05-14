# 📋 Notification Priority System — Logging Middleware

A reusable, beginner-friendly `Log()` function that POSTs structured log entries
to the company's evaluation-service API.  Works in both **Node.js** (backend)
and **React / Vite** (frontend) environments.

---

## 📁 Folder Structure

```
notification-logger/
│
├── src/
│   ├── logger.js          ← CommonJS version  (Node.js / Express backend)
│   └── logger.esm.js      ← ESM version       (React / Vite frontend)
│
├── examples/
│   ├── backend/
│   │   └── notificationHandler.js    ← Backend handler example
│   │
│   ├── express-middleware/
│   │   └── requestLogger.js          ← Drop-in Express middleware
│   │
│   └── frontend/
│       ├── useLogger.js              ← React custom hook
│       └── notificationApi.js        ← Axios API layer with logging
│
├── package.json
└── README.md
```

---

## 🚀 Setup Commands

```bash
# 1. Clone / navigate to the project
cd notification-logger

# 2. Install dependencies
npm install

# 3. (Optional) Install express for running the middleware example
npm install express --save-dev
```

---

## 🔧 Core API — `Log(stack, level, package, message)`

| Argument  | Type   | Allowed values |
|-----------|--------|----------------|
| `stack`   | string | `"backend"` · `"frontend"` |
| `level`   | string | `"debug"` · `"info"` · `"warn"` · `"error"` · `"fatal"` |
| `package` | string | See table below |
| `message` | string | Any human-readable string |

### Package names

| Frontend-only | Both stacks |
|---------------|-------------|
| `api` · `component` · `hook` · `page` · `state` · `style` | `auth` · `config` · `middleware` · `utils` |

> ⚠️ All values **must be lowercase**.

---

## 📡 API Request Details

**Endpoint:** `POST http://4.224.186.213/evaluation-service/logs`

**Request body (exact structure):**
```json
{
  "stack":   "backend",
  "level":   "error",
  "package": "handler",
  "message": "received string, expected bool"
}
```

---

## 💡 Example `Log()` Calls

```js
// Company-required examples
Log("backend", "error", "middleware", "received string, expected bool")
Log("backend", "fatal", "utils",      "Critical database connection failure.")

// Backend examples
Log("backend", "info",  "config",     "App config loaded")
Log("backend", "warn",  "auth",       "JWT token expiring soon")
Log("backend", "debug", "middleware", "Request headers validated")

// Frontend examples
Log("frontend", "info",  "component", "NotificationCard mounted")
Log("frontend", "error", "api",       "Failed to fetch notifications")
Log("frontend", "warn",  "hook",      "useNotifications: empty response")
Log("frontend", "debug", "state",     "Notification marked as viewed")
```

---

## 🖥️ Backend Usage (Node.js)

```js
const { Log, logger } = require("./src/logger");

// Full form
await Log("backend", "error", "middleware", "Something went wrong");

// Shortcut helpers
await logger.info("backend",  "config",     "Server started");
await logger.warn("backend",  "auth",       "Invalid token received");
await logger.fatal("backend", "utils",      "DB connection lost");
```

---

## ⚛️ Frontend Usage (React / Vite)

```js
import { Log, logger } from "./src/logger.esm.js";

// Full form
await Log("frontend", "info", "component", "NotificationList rendered");

// Shortcut helpers
await logger.error("frontend", "api",  "Fetch failed");
await logger.debug("frontend", "hook", "useFilter hook triggered");
```

### React Hook (recommended for components)

```js
// src/hooks/useLogger.js  — copy from examples/frontend/useLogger.js
import { useLogger } from "./hooks/useLogger";

function MyComponent() {
  const { logInfo, logError, logWarn } = useLogger("component");

  useEffect(() => {
    logInfo("MyComponent mounted");
  }, []);
}
```

---

## 🚂 Express Middleware Usage

```js
const express = require("express");
const {
  requestLoggerMiddleware,
  errorLoggerMiddleware,
} = require("./examples/express-middleware/requestLogger");

const app = express();

app.use(requestLoggerMiddleware);  // logs every incoming request

// ... your routes here ...

app.use(errorLoggerMiddleware);    // logs unhandled errors
```

---

## ▶️ Run Examples

```bash
# Run backend handler example
npm run test:backend

# Run the Express middleware server (visit http://localhost:4000)
npm run test:express
```

---

## 📤 GitHub Push Commands

```bash
# ── First time setup ──────────────────────────────────────────

# Initialise git (skip if already done)
git init

# Add remote (replace <your-username> and <your-repo>)
git remote add origin https://github.com/<your-username>/<your-repo>.git

# ── Add the logger files ──────────────────────────────────────

git add src/logger.js
git add src/logger.esm.js
git add examples/backend/notificationHandler.js
git add examples/express-middleware/requestLogger.js
git add examples/frontend/useLogger.js
git add examples/frontend/notificationApi.js
git add package.json
git add README.md

# ── Commit ────────────────────────────────────────────────────

git commit -m "feat: add reusable logging middleware (Log function)

- Core Log(stack, level, package, message) function
- CommonJS version for Node.js/Express backend
- ESM version for React/Vite frontend
- Input validation with clear error messages
- Axios POST to evaluation-service /logs endpoint
- Convenience shortcut helpers (logger.info, .error, etc.)
- Express request + error logger middleware
- React useLogger custom hook
- Frontend Axios API layer example with interceptors"

# ── Push ──────────────────────────────────────────────────────

git push -u origin main
# (use 'master' instead of 'main' if your default branch is master)
```

---

## 🛡️ Error Handling

The `Log()` function **never throws**.  Instead it returns an object:

```js
const result = await Log("backend", "error", "middleware", "Something failed");

if (!result.success) {
  // result.error contains a human-readable description
  console.warn("Logger failed:", result.error);
}
```

Errors handled gracefully:
- Missing or invalid arguments → validation error (no network call made)
- Network timeout / unreachable server → returns `{ success: false, error: "..." }`
- API 4xx / 5xx response → returns `{ success: false, error: "Log API error 4xx: ..." }`
