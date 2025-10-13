import express from "express";
import { getMe } from "./get-me";
import { auth } from "../../middlewares/auth";

export const userRouter = express.Router();

userRouter.use("/get-me", auth(["admin", "superadmin", "user"]), getMe);
