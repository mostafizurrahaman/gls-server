import express, { type Application } from "express";
import cors from "cors";
import { allRoutes } from "./app/routes";
import { notFoundHandler } from "./app/middlewares";
import globalErrorHandler from "./app/middlewares/global-error-handler";

// create an app :
const app: Application = express();

// application label middleware :
app.use(express.json());
app.use(
  cors({
    origin: "*",
  })
);
app.use(express.urlencoded({ extended: true }));

// define a route handler for the default home page
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the professional glass server!",
  });
});

// health check route:
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is healthy",
  });
});

// api v1 routes :
app.use("/api/v1", allRoutes);

// not found routes :
app.use(notFoundHandler);

// ** Global Error Handler ** //
app.use(globalErrorHandler);

export default app;
