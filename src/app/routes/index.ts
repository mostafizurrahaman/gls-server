import express from "express";
import { authRouter } from "./auth";
import { userRouter } from "./users";

export const allRoutes = express.Router();

const routes = [
  {
    path: "/auth",
    route: authRouter,
  },
  {
    path: "/user",
    route: userRouter,
  },
];

routes.forEach((route) => {
  allRoutes.use(route.path, route.route);
});
