import { demoCredentials } from "../db/seed.js";

const credentialCards = demoCredentials
  .map(
    (credential) => `
      <div class="card">
        <p class="eyebrow">${credential.role.toUpperCase()}</p>
        <h3>${credential.email}</h3>
        <p>Password: ${credential.password}</p>
      </div>
    `,
  )
  .join("");

export const renderLandingPage = () => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>BlueLedger Finance Backend</title>
    <style>
      :root {
        --bg: #050b16;
        --panel: rgba(12, 21, 40, 0.92);
        --accent: #3ca6ff;
        --accent-soft: rgba(60, 166, 255, 0.18);
        --text: #f4f8ff;
        --muted: #9bb2cc;
        --border: rgba(96, 151, 220, 0.24);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: "Segoe UI", "SF Pro Display", sans-serif;
        color: var(--text);
        background:
          radial-gradient(circle at top left, rgba(60, 166, 255, 0.22), transparent 28%),
          radial-gradient(circle at right center, rgba(25, 85, 170, 0.32), transparent 30%),
          linear-gradient(180deg, #06101d 0%, #03070f 100%);
      }
      main {
        max-width: 1180px;
        margin: 0 auto;
        padding: 56px 20px 80px;
      }
      .hero {
        display: grid;
        gap: 24px;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        align-items: center;
      }
      .hero-copy {
        padding: 32px;
        border: 1px solid var(--border);
        border-radius: 28px;
        background: linear-gradient(180deg, rgba(10, 18, 34, 0.92), rgba(6, 12, 22, 0.98));
        box-shadow: 0 18px 60px rgba(0, 0, 0, 0.38);
      }
      .badge {
        display: inline-flex;
        padding: 8px 14px;
        border-radius: 999px;
        background: var(--accent-soft);
        border: 1px solid rgba(60, 166, 255, 0.28);
        color: #b9deff;
        font-size: 12px;
        letter-spacing: 0.18em;
      }
      h1 {
        margin: 18px 0 14px;
        font-size: clamp(2.2rem, 5vw, 4.5rem);
        line-height: 0.95;
      }
      p {
        color: var(--muted);
        line-height: 1.7;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 28px;
      }
      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 13px 18px;
        border-radius: 14px;
        text-decoration: none;
        font-weight: 600;
        color: var(--text);
        border: 1px solid transparent;
      }
      .button.primary {
        background: linear-gradient(135deg, #1786ff, #45b0ff);
        color: #04101f;
      }
      .button.secondary {
        border-color: var(--border);
        background: rgba(255, 255, 255, 0.02);
      }
      .grid {
        display: grid;
        gap: 18px;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        margin-top: 32px;
      }
      .card {
        padding: 22px;
        border-radius: 22px;
        background: var(--panel);
        border: 1px solid var(--border);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
      }
      .eyebrow {
        margin: 0 0 8px;
        color: #7cc7ff;
        font-size: 12px;
        letter-spacing: 0.2em;
      }
      ul {
        margin: 0;
        padding-left: 18px;
        color: var(--muted);
        line-height: 1.7;
      }
      section {
        margin-top: 24px;
      }
      @media (max-width: 700px) {
        .hero-copy {
          padding: 24px;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <div class="hero">
        <section class="hero-copy">
          <span class="badge">FINANCE DATA PROCESSING ASSIGNMENT</span>
          <h1>BlueLedger<br />Backend</h1>
          <p>
            A role-aware finance API with JWT authentication, SQLite persistence,
            record management, validation, summary analytics, and a review-ready structure.
          </p>
          <div class="actions">
            <a class="button primary" href="/docs">Open API Docs</a>
            <a class="button secondary" href="/health">Health Check</a>
          </div>
        </section>
        <section class="grid">
          <div class="card">
            <p class="eyebrow">FEATURES</p>
            <ul>
              <li>RBAC for viewer, analyst, and admin</li>
              <li>CRUD for financial records with filtering and pagination</li>
              <li>Dashboard summaries, category totals, and trends</li>
              <li>Seeded demo users and transactions</li>
            </ul>
          </div>
          <div class="card">
            <p class="eyebrow">STACK</p>
            <ul>
              <li>Fastify + TypeScript</li>
              <li>SQLite via better-sqlite3</li>
              <li>JWT authentication</li>
              <li>Swagger UI with dark custom styling</li>
            </ul>
          </div>
        </section>
      </div>
      <section>
        <div class="grid">${credentialCards}</div>
      </section>
    </main>
  </body>
</html>`;
