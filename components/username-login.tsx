"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useLogin } from "@/lib/hooks/useSession";
import { Button } from "@/components/ui/button";

export function UsernameLogin() {
  const [username, setUsername] = useState("");
  const login = useLogin();

  return (
    <main className="grid min-h-[100dvh] place-items-center p-5">
      <section className="panel w-full max-w-sm p-7 sm:p-9">
        <Image src="/habit-tracker.svg" width={42} height={42} alt="" priority />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Habit Tracker</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Enter a username to open or create a tracker.
        </p>
        <form className="mt-7" onSubmit={event => {
          event.preventDefault();
          login.mutate(username);
        }}>
          <label htmlFor="username" className="text-sm font-medium">Username</label>
          <input
            id="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={32}
            pattern="[A-Za-z0-9_\-]{1,32}"
            title="Use letters, numbers, underscores or hyphens"
            value={username}
            onChange={event => setUsername(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 outline-none focus:border-primary"
            placeholder="Your username"
            required
          />
          {login.isError && <p className="mt-3 text-sm text-rose-300" role="alert">{login.error.message}</p>}
          <Button type="submit" className="mt-4 h-11 w-full gap-2" disabled={login.isPending}>
            {login.isPending ? "Opening…" : "Continue"} <ArrowRight size={16} />
          </Button>
        </form>
        <p className="mt-5 text-xs leading-5 text-muted-foreground">
          Anyone who knows the username can open this tracker.
        </p>
      </section>
    </main>
  );
}
