import express from "express";
import { getSettingsRoute } from "./get-settings";
import { updateSettingsRoute } from "./update-settings";
import { auth } from "../../middlewares/auth";

export const settingsRouter = express.Router();

// GET /settings - Get global settings (public access)
settingsRouter.get("/", getSettingsRoute);

// PUT /settings - Update global settings (admin/superadmin only)
settingsRouter.put("/", updateSettingsRoute);

// Export individual routes for potential individual use
export { getSettingsRoute, updateSettingsRoute };
