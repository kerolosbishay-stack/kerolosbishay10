// KERO AI assistant settings (separate from firebase-config.js, so your Firebase keys are never touched).
// 1) In the Firebase console enable AI Services > AI Logic (Gemini Developer API).
// 2) Then change enabled to true. The assistant button appears for logged-in students only.
window.KERO_AI = {
  enabled: false,
  // Model names change over time: check "Firebase AI Logic > Models" and use a current Flash / Flash-Lite name.
  model: "gemini-3.5-flash-lite",
  // Optional: reCAPTCHA v3 site key if you turn on Firebase App Check for AI Logic (recommended).
  appCheckSiteKey: ""
};
