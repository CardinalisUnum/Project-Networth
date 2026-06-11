import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@networth/shared";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const [status, setStatus] = useState<string>("Ready to connect to the API shell.");
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    setStatus(`Validated login payload for ${values.email}. Wire this to the Fastify auth route next.`);
  });

  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <h1>Login shell</h1>
        <p>
          The form is already wired to the shared schema so client and server validation stay aligned.
        </p>
        <form className={styles.form} onSubmit={submit}>
          <label>
            Email
            <input {...form.register("email")} type="email" autoComplete="email" />
            {form.formState.errors.email ? <span>{form.formState.errors.email.message}</span> : null}
          </label>
          <label>
            Password
            <input {...form.register("password")} type="password" autoComplete="current-password" />
            {form.formState.errors.password ? <span>{form.formState.errors.password.message}</span> : null}
          </label>
          <button type="submit">Validate</button>
        </form>
        <p className={styles.status}>{status}</p>
      </section>
    </main>
  );
}
