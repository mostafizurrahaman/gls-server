import { JwtPayload } from "jsonwebtoken";

export * from "./response";

declare global {
  namespace Express {
    interface Request {
      user: JwtPayload;
    }
  }
}
