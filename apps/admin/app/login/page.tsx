"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    await signIn("credentials", {
      email,
      password,
      callbackUrl: "/dashboard",
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-xl bg-zinc-900 p-8"
      >
        <h1 className="mb-6 text-center text-3xl font-bold text-white">
          Paid Pedia Admin
        </h1>

        <input
          className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="mb-6 w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-white"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="w-full rounded-lg bg-yellow-500 p-3 font-semibold text-black"
        >
          Login
        </button>
      </form>
    </main>
  );
}