import { ZodError } from "zod";
export function formatZodError(error: ZodError) {
  return error.issues.reduce((acc, err) => {
    const field = err.path.join(".");
    acc[field] = err.message;
    return acc;
  }, {} as Record<string, string>);
}
