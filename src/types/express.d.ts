import type { auth } from "../utils/auth";

declare global {
  namespace Express {
    interface Request {
      session: typeof auth.$Infer.Session | null;
    }
  }
}
