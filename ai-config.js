// KERO AI assistant settings (separate from firebase-config.js, so your Firebase keys are never touched).
// 1) In the Firebase console enable AI Services > AI Logic (Gemini Developer API).
// 2) Then change enabled to true. The assistant button appears for logged-in students only.
window.KERO_AI = {
  enabled: true,
  // Model names change over time: check "Firebase AI Logic > Models" and use a current Flash / Flash-Lite name.
  model: "gemini-3.5-flash-lite",
  // reCAPTCHA Enterprise (Fraud Defense) site key used by Firebase App Check.
  appCheckSiteKey: "6Lc8XlAuAAAAAEcgkdDv9C0ntm_epsYKU9bBOPUV"
};
