import * as z from "zod";
import ApiError from "../utils/apiError.js";

const passwordSchema = z
  .string({ required_error: "Password is required" })
  .min(6, "Password must be at least 6 characters long")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character");

const newUserValidation = z
  .object({
    fullName: z.string({
      required_error: "Full name is required",
      invalid_type_error: "Full name must be a string",
    }),

    email: z
      .string({ required_error: "Email is required" })
      .email("Please provide a valid email address"),

    password: passwordSchema,

    confirmPassword: z.string({
      required_error: "Please confirm your password",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and confirm password do not match",
    path: ["confirmPassword"],
  });

export const checkNewCredentials = (req, _, next) => {
  const result = newUserValidation.safeParse(req.body);

  if (!result.success) {
    throw new ApiError(400, result.error.issues[0].message);
  }

  next();
};

const loginValidation = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .email("Please provide a valid email address"),

  password: z.string({
    required_error: "Password is required",
  }),
});

export const checkLoginCredential = (req, _, next) => {
  const result = loginValidation.safeParse(req.body);

  if (!result.success) {
    throw new ApiError(400, result.error.issues[0].message);
  }

  next();
};

const todoValidation = z.object({
  description: z.string({
    required_error: "Please provide todo description",
  }),

  notes: z
    .string({ invalid_type_error: "Notes must be a string" })
    .nullish(),

  deadline: z
    .string({ required_error: "Please provide deadline" })
    .datetime("Deadline must be a valid ISO date-time"),

  priority: z
  .number({
    required_error: "Please set priority (low, medium, or high)",
    invalid_type_error: "Priority must be a number",
  })
  .int("Priority must be an integer")
  .refine((val) => [1, 2, 3].includes(val), {
    message: "Priority must be 1 (low), 2 (medium), or 3 (high)",
  }),

  parentTodo: z
    .string({ invalid_type_error: "Parent todo must be a string" })
    .nullish(),

  _id: z.string().optional(),

  createdBy: z.string({
    required_error: "User information is required",
  }),
});

export const checkNewTodo = (req, _, next) => {
  const result = todoValidation.safeParse(req.body);

  if (!result.success) {
    throw new ApiError(400, result.error.issues[0].message);
  }

  next();
};

const existingTodoValidation = z.object({
  description: z.string({
    required_error: "Please provide todo description",
  }),

  notes: z.string().nullish(),

  deadline: z
    .string({ required_error: "Please provide deadline" })
    .datetime("Deadline must be a valid ISO date-time"),

  priority: z
  .number({
    required_error: "Please set priority (low, medium, or high)",
    invalid_type_error: "Priority must be a number",
  })
  .int("Priority must be an integer")
  .refine((val) => [1, 2, 3].includes(val), {
    message: "Priority must be 1 (low), 2 (medium), or 3 (high)",
  }),

  parentTodo: z.string().nullish(),

  _id: z.string({
    required_error: "Todo ID is required",
  }),

  createdBy: z.string({
    required_error: "User information is required",
  }),
});

export const checkExistingTodo = (req, _, next) => {
  const result = existingTodoValidation.safeParse(req.body);

  if (!result.success) {
    throw new ApiError(400, result.error.issues[0].message);
  }

  next();
};
