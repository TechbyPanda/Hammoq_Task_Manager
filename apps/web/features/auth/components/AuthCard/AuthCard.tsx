import type { ReactNode } from "react";
import styles from "./AuthCard.module.css";

type AuthCardProps = {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
};

// Shared layout for sign-up and sign-in: same card, different content.
// The pages pass in what differs (text, form, footer link); this owns how it looks.
export function AuthCard({ title, description, footer, children }: AuthCardProps) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.description}>{description}</p>
        </header>
        {children}
        <p className={styles.footer}>{footer}</p>
      </section>
    </main>
  );
}
