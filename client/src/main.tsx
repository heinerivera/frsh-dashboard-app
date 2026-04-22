import React from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

// Clerk is optional — when the publishable key isn't set we render the app
// without auth. In production the deploy docs require setting it.
function Root() {
  const app = (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
  if (!clerkPubKey) return app;
  return (
    <ClerkProvider publishableKey={clerkPubKey} afterSignOutUrl="/login">
      {app}
    </ClerkProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
