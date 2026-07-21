import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { loginSchema, registerSchema } from "@networth/shared";
import { useAuthStore } from "../stores/auth.store";
import styles from "./LoginPage.module.css";

type Mode = "login" | "register";

interface FormValues {
  name: string;
  email: string;
  password: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    defaultValues: { name: "", email: "", password: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    setError(null);

    if (mode === "register") {
      const parsed = registerSchema.safeParse(values);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Invalid input");
        return;
      }
      setSubmitting(true);
      try {
        await register(parsed.data.name, parsed.data.email, parsed.data.password);
        navigate("/dashboard");
      } catch {
        setError("Could not create account. Try a different email.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      navigate("/dashboard");
    } catch {
      setError("Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <h1>{mode === "login" ? "Log in" : "Create your account"}</h1>
        <form className={styles.form} onSubmit={(e) => void submit(e)}>
          {mode === "register" ? (
            <label>
              Name
              <input {...form.register("name")} type="text" autoComplete="name" />
            </label>
          ) : null}
          <label>
            Email
            <input {...form.register("email")} type="email" autoComplete="email" />
          </label>
          <label>
            Password
            <input
              {...form.register("password")}
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </label>
          <button type="submit" disabled={submitting}>
            {mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
        {error ? <p className={styles.status}>{error}</p> : null}
        <p className={styles.status}>
          {mode === "login" ? (
            <button
              type="button"
              onClick={() => {
                setMode("register");
              }}
            >
              Need an account? Register
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode("login");
              }}
            >
              Already have an account? Log in
            </button>
          )}
        </p>
      </section>
    </main>
  );
}
