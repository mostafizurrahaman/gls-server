import z from "zod";

export const signupSchema = z.object({
  name: z.string({
    error: "Name is required!",
  }),
  email: z
    .string({
      error: "Email is required!",
    })
    .email("invalid Email"),
  profileUrl: z
    .string({
      error: "Profileurl is required",
    })
    .url("Invalid Url!")
    .optional(),
  password: z.string({
    error: "Password is required!",
  }),
});
