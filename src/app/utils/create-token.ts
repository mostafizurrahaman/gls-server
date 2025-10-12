import jwt from "jsonwebtoken";
import type { SignOptions, Secret } from "jsonwebtoken";
import { UserRole } from "../db/schemas";

interface IUser {
  email: string;
  role: UserRole;
}

export const CreateToken = (
  payload: IUser,
  secretToken: string,
  expiresIn: string | number
): string => {
  const options = { expiresIn } as unknown as SignOptions;

  const token = jwt.sign(
    { ...payload, role: payload.role as string },
    secretToken as Secret,
    options
  );

  return token;
};
