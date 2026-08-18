# 🛡️ Security Policy — Google ReelMind

Google ReelMind is built with enterprise security, privacy-first telemetry handling, and defense-in-depth principles.

---

## 🔒 Security Architecture & Measures

### 1. HTTP Security Headers (OWASP Compliant)
ReelMind enforces strict HTTP headers using **Helmet**:
* **X-Content-Type-Options:** `nosniff` — Prevents MIME-sniffing attacks.
* **X-Frame-Options:** `SAMEORIGIN` — Mitigates clickjacking.
* **X-XSS-Protection:** `1; mode=block` — Active reflected XSS protection.
* **Referrer-Policy:** `strict-origin-when-cross-origin` — Protects internal referrer metadata.
* **HSTS:** `Strict-Transport-Security` enabled in production.

### 2. Denial of Service (DoS) & Abuse Mitigation
* **Express Rate Limiting:** All `/api/*` endpoints are rate-limited to **300 requests per 15-minute window** per IP address.
* **Body Size Limits:** JSON payload size is strictly capped at `1MB` (`express.json({ limit: '1mb' })`).
* **In-Memory TTL Caching:** YouTube search queries and responses are cached for 15 minutes to prevent upstream API exhaustion.

### 3. Input Validation & Strict Schema Enforcement
* All state-mutating POST requests (`/api/interactions/record`, `/api/pipeline/analyze`) are validated at runtime using **Zod** schemas.
* Malformed, oversized, or unparseable input is rejected immediately with structured `400 Bad Request` responses before reaching agent pipelines.

### 4. API Key Protection & Secret Management
* Google Gemini API keys (`GEMINI_API_KEY`) and YouTube Data API keys (`YOUTUBE_API_KEY`) are managed exclusively via environment variables (`server/.env`).
* `.env` files are explicitly excluded via `.gitignore` and `.dockerignore`.
* Zero client-side exposure: Frontend communicates solely with the backend proxy; raw API keys are never bundled or transmitted to the browser.

### 5. Privacy & Telemetry Minimization
* ReelMind does not track PII (Personally Identifiable Information).
* Session IDs are pseudorandomly generated client-side (`sess_<timestamp>`) with zero cross-session tracking or external telemetry leakage.

---

## 🐛 Reporting a Vulnerability

If you discover a security vulnerability in Google ReelMind, please report it privately:
* **Email:** `security@reelmind.ai` (or via GitHub Security Advisories)
* **Response Time:** We acknowledge reports within 24 hours and aim to provide fixes within 48 hours.
