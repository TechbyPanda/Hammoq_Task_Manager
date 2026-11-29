export const ROUTES = {
  home: "/",
  signUp: "/auth/signup",
  signIn: "/auth/signin",
  newTask: "/task/new",
  task: (id: string) => `/task/${encodeURIComponent(id)}`,
  editTask: (id: string) => `/task/${encodeURIComponent(id)}/edit`,
} as const;
