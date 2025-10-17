import express from "express";
import { getAllCategoriesRoute } from "./get-all-categories";
import { createCategoryRoute } from "./create-category";
import { updateCategoryRoute } from "./update-categories";
import { deleteCategoryRoute } from "./delete-categories";
import { getSingleCategoryRoute } from "./get-category-details";
import { getBulkCategoriesRoute } from "./get-bulk-category-detail-for-export";

export const categoriesRouter = express.Router();

categoriesRouter.use("/", getAllCategoriesRoute);
categoriesRouter.use("/", createCategoryRoute);
categoriesRouter.use("/", updateCategoryRoute);
categoriesRouter.use("/", deleteCategoryRoute);
categoriesRouter.use("/", getSingleCategoryRoute);
categoriesRouter.use("/", getBulkCategoriesRoute);

// Export individual routes for potential individual use
export {
  getAllCategoriesRoute,
  createCategoryRoute,
  updateCategoryRoute,
  deleteCategoryRoute,
  getSingleCategoryRoute,
  getBulkCategoriesRoute,
};
