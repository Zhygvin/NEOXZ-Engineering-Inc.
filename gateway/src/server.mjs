import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { GoogleGenAI } from "@google/genai";
import { createApp } from "./app.mjs";

const port = Number(process.env.PORT || 8080);
const projectId = process.env.FIREBASE_PROJECT_ID;
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

if (!projectId) throw new Error("FIREBASE_PROJECT_ID is required.");
if (!apiKey) throw new Error("GEMINI_API_KEY is required.");

const firebaseApp = initializeApp({
  credential: applicationDefault(),
  projectId
});
const auth = getAuth(firebaseApp);
const genAI = new GoogleGenAI({ apiKey });

const app = createApp({
  verifyIdToken: (token, checkRevoked) => auth.verifyIdToken(token, checkRevoked),
  generateContent: async (prompt) => {
    const response = await genAI.models.generateContent({ model, contents: prompt });
    return response.text || "";
  },
  readiness: () => ({
    ready: Boolean(projectId && apiKey),
    checks: {
      firebaseProjectConfigured: Boolean(projectId),
      geminiCredentialConfigured: Boolean(apiKey)
    }
  })
});

app.listen(port, "0.0.0.0", () => {
  console.log(`NEOXZ gateway listening on port ${port}`);
});
