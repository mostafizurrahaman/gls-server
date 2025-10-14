import express from "express";
import { authRouter } from "./auth";
import { userRouter } from "./users";
import { heroSliderRoutes } from "./sliders";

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
  {
    path: "/hr-slider",
    route: heroSliderRoutes,
  },
];

routes.forEach((route) => {
  allRoutes.use(route.path, route.route);
});
