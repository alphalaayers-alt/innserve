"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import Image from "next/image";
import "./auth.css";
import { authenticate, demo } from "@/lib/demoAuth";

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const isLogin = mode === "login";

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const message = await authenticate(new FormData(event.currentTarget), isLogin);
      if (!message) {
        router.replace("/dashboard");
        return;
      }
      setError(message);
    } catch {
      setError("Could not access your demo account. Allow browser storage and try again.");
    }
    setBusy(false);
  };

  return (
    <main className="access">
      <section>
        <Link href="/"><Image src="/brand/logo.png" alt="InnServe" width={265} height={61} unoptimized /></Link>
        <h2>Every service.<br/><span>One workspace.</span></h2>
        <p>Restaurant, bar and café operations, connected<br/>from order to payment.</p>
        <Image src="/brand/dashboard.svg" alt="InnServe dashboard preview" width={664} height={430} unoptimized />
      </section>
      <div>
        <form id="auth" method="post" onSubmit={onSubmit}>
          <h1>{isLogin ? "Welcome back" : "Create an account"}</h1>
          <p>{isLogin ? "Sign in to your outlet workspace." : "Start with your restaurant details."}</p>
          {!isLogin && <label>Full name<input name="name" id="name" required placeholder="Your name"/></label>}
          <label>Outlet / workspace
            <input id="restaurant" name="restaurant" required={!isLogin} placeholder={isLogin?"Little Amsterdam":"Outlet name"}/>
          </label>
          <label>Email
            <input id="email" type="email" autoComplete="email" name="email" required placeholder="manager@restaurant.com"/>
          </label>
          <label htmlFor="password">Password</label>
          <div className="pass">
            <input id="password" name="password" type={showPassword?"text":"password"} autoComplete={isLogin?"current-password":"new-password"} minLength={8} required placeholder="••••••••••"/>
            <button type="button" onClick={()=>setShowPassword(!showPassword)}>{showPassword?"Hide":"Show"}</button>
          </div>
          {isLogin && <details>
            <summary>Forgot password?</summary>
            Demo accounts are local to this browser. Use the sample account below or create a new account.
          </details>}
          {error && <p role="alert">{error}</p>}
          <button className="submit" disabled={busy}>{busy?"Opening…":isLogin?"Sign in":"Sign up"}<span aria-hidden>→</span></button>
          <small>Browser-only demo. Use test details only.</small>
          {isLogin && <button type="button" className="fill-demo" onClick={event=>{
            const form=event.currentTarget.form!;
            form.restaurant.value="Little Amsterdam";
            form.email.value=demo.email;
            form.password.value=demo.password;
            setError("");
          }}>Fill demo credentials</button>}
          <footer>{isLogin?"No account? ":"Already have an account? "}
            <Link href={isLogin?"/signup":"/login"}>{isLogin?"Sign up":"Log in"}</Link>
          </footer>
        </form>
      </div>
    </main>
  );
}
