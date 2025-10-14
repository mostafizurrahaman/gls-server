import express from "express";
import createSliderRoute from "./create-slider";

export const heroSliderRoutes = express.Router();

// sliders routes :
heroSliderRoutes.use("/create", createSliderRoute);
