import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, Users, Clock3 } from "lucide-react";
import styles from "./HomePage.module.css";

const pillars = [
  {
    icon: ShieldCheck,
    title: "Security-first foundation",
    description: "Cookie-based sessions, strict validation, rate limiting, and a locked-down API shell.",
  },
  {
    icon: Sparkles,
    title: "Smart memory",
    description: "Shared schemas, contact notes, AI starters, and a design system ready for the real product.",
  },
  {
    icon: Users,
    title: "Network intelligence",
    description: "The app structure is ready for contacts, events, intros, nudges, and social graph features.",
  },
  {
    icon: Clock3,
    title: "Built to scale",
    description: "A monorepo layout with shared types makes future feature work safer and faster.",
  },
];

export function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.kicker}>NetWorth foundation</span>
          <h1>Secure relationship intelligence for a serious business.</h1>
          <p>
            This scaffold establishes the architecture, validation, and security posture before feature work begins.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} to="/login">
              Open app shell
            </Link>
            <a className={styles.secondaryAction} href="/api/v1">
              Check API status
            </a>
          </div>
        </div>

        <motion.div
          className={styles.card}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2>Foundation checklist</h2>
          <ul>
            <li>Strict TypeScript across the monorepo</li>
            <li>Shared Zod schemas for client and server</li>
            <li>Fastify API with security headers and CORS controls</li>
            <li>React + Vite web shell with routing and design tokens</li>
          </ul>
        </motion.div>
      </section>

      <section className={styles.grid}>
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article key={pillar.title} className={styles.pillar}>
              <Icon size={20} />
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
