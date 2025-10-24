import express from "express";
import { getAllTestimonialsRoute } from "./get-all-testimonials";
import { createTestimonialRoute } from "./create-testimonial";
import { updateTestimonialRoute } from "./update-testimonial";
import { deleteTestimonialRoute } from "./delete-testimonial";
import { getTestimonialDetailsRoute } from "./get-testimonial-details";
import { auth } from "../../middlewares/auth";

export const testimonialsRouter = express.Router();

// GET /testimonials - Get all testimonials (public access)
testimonialsRouter.get("/", getAllTestimonialsRoute);

// POST /testimonials - Create testimonial (admin/superadmin only)
testimonialsRouter.post("/", createTestimonialRoute);

// GET /testimonials/:id - Get single testimonial details (public access)
testimonialsRouter.get("/:id", getTestimonialDetailsRoute);

// PUT /testimonials/:id - Update testimonial (admin/superadmin only)
testimonialsRouter.put("/:id", updateTestimonialRoute);

// DELETE /testimonials/:id - Delete testimonial (admin/superadmin only)
testimonialsRouter.delete("/:id", deleteTestimonialRoute);

// Export individual routes for potential individual use
export {
  getAllTestimonialsRoute,
  createTestimonialRoute,
  updateTestimonialRoute,
  deleteTestimonialRoute,
  getTestimonialDetailsRoute,
};
