import express from "express";
import { createUserRoute } from "./create-user";
import { validateZodSchema } from "../../middlewares";
import { loginSchema, signupSchema } from "../../schemas/auth";
import { loginUserRoute } from "./login-user";

export const authRouter = express.Router();

authRouter.use("/sign-up", validateZodSchema({ body: signupSchema }), createUserRoute);
authRouter.use("/sign-in", validateZodSchema({ body: loginSchema }), loginUserRoute);
