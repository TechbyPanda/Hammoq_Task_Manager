import type { ReactNode } from "react";
import { AppLogo } from "@/components/layout/AppLogo/AppLogo";
import styles from "./AppHeader.module.css";

type AppHeaderProps = {
  children?: ReactNode;
};

export function AppHeader({ children }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <AppLogo />
        <div className={styles.actions}>{children}</div>
      </div>
    </header>
  );
}
