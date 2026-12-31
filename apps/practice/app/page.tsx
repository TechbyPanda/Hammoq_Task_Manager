import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import styles from "./page.module.css";

// Every folder in app/(projects) that has a page.tsx is a project. The brackets make it a route
// group: the folder name is left out of the URL, so (projects)/products is served at /products.
const PROJECTS_DIR = join(process.cwd(), "app", "(projects)");

function getProjectSlugs(): string[] {
  return readdirSync(PROJECTS_DIR).filter((name) =>
    existsSync(join(PROJECTS_DIR, name, "page.tsx")),
  );
}

// "task-scheduler" -> "Task scheduler"
function toTitle(slug: string): string {
  const words = slug.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export default function Home() {
  return (
    <main className={styles.page}>
      <h1>Practice projects</h1>
      <ul className={styles.projectList}>
        {getProjectSlugs().map((slug) => (
          <li key={slug}>
            <Link href={`/${slug}`} className={styles.projectLink}>
              {toTitle(slug)}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
