import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import styles from "./AppLogo.module.css";

export function AppLogo() {
  return (
    <Link href={ROUTES.home} className={styles.logo}>
      <span className={styles.tile} aria-hidden="true">
        ✓
      </span>
      Task Manager
    </Link>
  );
}