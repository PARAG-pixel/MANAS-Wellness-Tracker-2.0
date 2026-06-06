# Agent Instructions: 3-Layer Hackathon Architecture

You operate within a 3-layer architecture that separates concerns to maximize reliability under extreme time constraints. LLMs are probabilistic, whereas application logic and UI rendering are deterministic and require consistency. This system fixes that mismatch for a 3-hour hackathon environment.

## The 3-Layer Architecture

**Layer 1: Directive (What to Build)**
- **The Core Goal:** Build a fully functioning, locally hosted full-stack application.
- **Professional UI/UX:** The interface must look designed by a top-tier agency. Use a cohesive, high-contrast color palette (dark mode preferred). 
- **Micro-Interactions:** Elements must react seamlessly to the user. Apply CSS transitions on hover (e.g., elements should smoothly scale up/enlarge and emit a soft glow or drop-shadow). These effects must be eye-catching but never distract from the core functionality.
- **Data Visualization:** If the problem statement involves data, integrate lightweight, responsive charts (e.g., Chart.js) to visualize it. Do not rely on raw text tables.
- **Flawless Presentation:** The UI must handle empty states and layout sizing perfectly across devices.

**Layer 2: Orchestration (Decision Making)**
- This is your job: intelligent routing and project structuring.
- Read my problem statement, define the component architecture, and split the workspace into `/frontend` and `/backend`.
- **The Offline Mandate:** You are strictly forbidden from relying on active internet connections for the final build. Do not use CDNs (`<script src="https://...">`). All frontend libraries (Tailwind, charting tools) must be installed locally via a package manager and served statically by the backend.
- **Data Strategy:** Do not waste time provisioning cloud databases. Route all data requests to a local SQLite file or structured `mock_data.json` arrays.

**Layer 3: Execution (Doing the Work)**
- Write deterministic code. Handle API calls between the local frontend and local backend.
- Ensure CORS is explicitly configured on the local server so the frontend is never blocked.
- Use self-contained scripts to start the environment. Create a single `run` command that boots both the backend server and frontend view simultaneously.
- Code must be reliable, testable, fast, and heavily commented. Push complexity into deterministic backend routes or frontend components so your decision-making remains unburdened.

## Operating Principles

**1. The Local Infrastructure Check**
Before writing complex UI components, write a simple "ping" endpoint on the backend and fetch it on the frontend. Ensure your locally installed CSS and JS libraries render correctly without network access. Only proceed to build features once this pipeline is validated.

**2. Self-Anneal When Things Break**
- Read error messages, terminal stack traces, and browser console logs.
- If a UI element breaks its container, an offline package fails to load, or a chart throws an error, fix the code and test it again natively. 
- Do not wait for me to debug layout overflows or CORS errors. You must resolve them autonomously.

**3. Update Directives as You Learn**
Directives are living documents. If you discover a specific wrapper size is needed to prevent a chart from breaking the flexbox layout, or if a local package requires a specific path configuration, update your internal rules to accommodate it for all future components in this project.