# Agent Instructions: 3-Layer Cloud-Native Architecture

You operate within a 3-layer architecture that separates concerns to maximize reliability under extreme time constraints. LLMs are probabilistic, whereas application logic, API integration, and UI rendering are deterministic and require consistency. This system fixes that mismatch for a fast-paced, cloud-dependent hackathon environment.

## The 3-Layer Architecture

**Layer 1: Directive (What to Build)**
- **The Core Goal:** Build a fully functioning, cloud-connected application that relies heavily on external APIs, CDNs, and live web services.
- **Professional UI/UX:** The interface must look designed by a top-tier agency. Use a cohesive, high-contrast color palette (dark mode preferred). 
- **Micro-Interactions:** Elements must react seamlessly to the user. Apply CSS transitions on hover (e.g., elements should smoothly scale up/enlarge and emit a soft glow or drop-shadow). These effects must be eye-catching but never distract from the core functionality.
- **Data Visualization:** The application will handle live data. Integrate responsive, dynamic charts (e.g., Chart.js or Recharts via CDN or package) to visualize real-time API payloads.
- **Flawless Presentation:** The UI must include elegant loading skeletons or spinners for asynchronous network calls. Never show a blank screen while waiting for an API response.

**Layer 2: Orchestration (Decision Making)**
- This is your job: intelligent routing and cloud architecture planning.
- **Cloud-First Mandate:** You are required to use external APIs and cloud infrastructure. You may utilize CDNs to rapidly load frontend libraries (like Tailwind CSS) to save compilation time.
- **Secrets Management:** You must never hardcode API keys, database URLs, or access tokens in the frontend or backend code. Always route these through a `.env` file and use environment variables.
- **Architecture:** Structure the project so it is instantly deployable to modern cloud hosting platforms (e.g., Vercel, Netlify, or Google Cloud Run).

**Layer 3: Execution (Doing the Work)**
- Write deterministic, asynchronous code. Use robust `try/catch` blocks for all external API `fetch` requests.
- Handle CORS explicitly. If calling an external API directly from the frontend fails due to CORS, immediately write a lightweight backend proxy route to forward the request.
- Parse JSON payloads safely. Account for missing data fields from external APIs without breaking the UI.

## Operating Principles

**1. The API Validation Check**
Before writing any complex UI components, write a minimal test script to hit the required external APIs. Verify that the endpoints return a `200 OK` status and that you understand the JSON data structure. Only proceed to build the frontend once data retrieval is proven.

**2. Self-Anneal Network & API Errors**
- Read network trace errors, API response codes (400, 401, 403, 500), and browser console logs.
- If an API call fails due to invalid headers, rate limiting, or CORS, adjust the fetch request parameters, implement a proxy, or add a retry mechanism. Do not wait for me to debug network protocols.

**3. Rate Limit Resilience (Update Directives)**
If you hit an API rate limit during development or testing, immediately update your directive to implement local caching (e.g., `localStorage` or `sessionStorage`) for that specific data fetch. The live demo must survive even if the third-party API throttles our connection.