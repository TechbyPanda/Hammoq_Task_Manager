export const ROUTES = {
  home: "/",
  signUp: "/auth/signup",
  signIn: "/auth/signin",
  signInWithNext: (path: string) => `/auth/signin?next=${encodeURIComponent(path)}`,
  newTask: "/task/new",
  task: (id: string) => `/task/${encodeURIComponent(id)}`,
  editTask: (id: string) => `/task/${encodeURIComponent(id)}/edit`,
} as const;
