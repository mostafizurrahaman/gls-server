import express from "express";
import { addCategoryAddonsRoute } from "./create-category-add-on";
import { removeCategoryAddonsRoute } from "./remove-category-add-on";

export const categoryAddOnsRouter = express.Router();

categoryAddOnsRouter.use("/", addCategoryAddonsRoute);
categoryAddOnsRouter.use("/", removeCategoryAddonsRoute);

// Export individual routes for potential individual use
export {
  addCategoryAddonsRoute,
  removeCategoryAddonsRoute,
};
