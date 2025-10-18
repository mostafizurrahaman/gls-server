import express from "express";
import { authRouter } from "./auth";
import { userRouter } from "./users";
import { heroSliderRoutes } from "./sliders";
import { categoriesRouter } from "./categories";
import { categoryAddOnsRouter } from "./category-add-ons";
import { servicesRouter } from "./services";
import { servicesAddOnRouter } from "./services-add-on";
import { contactUsRouter } from "./contact-us";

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
  {
    path: "/categories",
    route: categoriesRouter,
  },
  {
    path: "/categories/addons",
    route: categoryAddOnsRouter,
  },
  {
    path: "/services",
    route: servicesRouter,
  },
  {
    path: "/services/addons",
    route: servicesAddOnRouter,
  },
  {
    path: "/contact-us",
    route: contactUsRouter,
  },
];

routes.forEach((route) => {
  allRoutes.use(route.path, route.route);
});
