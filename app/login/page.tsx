import type { Metadata } from "next";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Sign in | PlanetBloxd",
  description: "Sign in or create an account to share your creations on PlanetBloxd.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
