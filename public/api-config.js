/**
 * API Configuration - Safe defaults (no secrets)
 * For local development: Copy to config.js (gitignored), add your keys, and load config.js after this.
 * NEVER commit real API keys to version control.
 */
window.__API_CONFIG__ = window.__API_CONFIG__ || {
    openai: "",
    google: ""
};
