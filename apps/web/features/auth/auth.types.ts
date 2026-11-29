// Mirrors the backend's toPublicUser(): never includes passwordHash.
export type User = {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

// Exactly what POST /auth/signup accepts. The backend schema is .strict(),
// so sending any extra key (like confirmPassword) is a 400.
export type SignUpPayload = {
  name: string;
  email: string;
  password: string;
};

// What the form collects: the payload plus UI-only fields.
export type SignUpFormValues = SignUpPayload & {
  confirmPassword: string;
};

export type SignUpField = keyof SignUpFormValues;

// Exactly what POST /auth/signin accepts. Sign-in has no UI-only fields,
// so the form values and the payload are the same shape.
export type SignInPayload = {
  email: string;
  password: string;
};

export type SignInField = keyof SignInPayload;

export type FieldErrors<Field extends string = string> = Partial<Record<Field, string>>;
