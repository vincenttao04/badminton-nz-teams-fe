import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Official sign in"
        description="For tournament officials and administrators."
      />
      <LoginForm />
    </div>
  );
}
