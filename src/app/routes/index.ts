import express from "express";
import { authRouter } from "./auth";

export const allRoutes = express.Router();

const routes = [
  {
    path: "/auth",
    route: authRouter,
  },
];

routes.forEach((route) => {
  allRoutes.use(route.path, route.route);
});
