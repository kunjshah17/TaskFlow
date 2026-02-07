import { asyncHandler } from "../utils/asyncHandler.js";
import { Todos } from "../models/todos.models.js";
import ApiResponse from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";

export const statusTodos = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { status, sorting } = req.query;

  let filter;

  if (status === "inbox") {
    filter = { isDeleted: false, isCompleted: false };
  } else if (status === "completed") {
    filter = { isDeleted: false, isCompleted: true };
  } else if (status === "archive") {
    filter = { isDeleted: true };
  } else {
    throw new ApiError(400, "Status is invalid");
  }
  let sortOption = {}
  if (sorting === 'createdAt' || sorting === 'priority' || sorting === 'deadline') {
    sortOption[sorting] = 1;
  }

  const todos = await Todos.find({
    createdBy: userId,
    ...filter
  }).sort(sortOption);

  res.status(200).json(
    new ApiResponse(200, "Requested status todos fetched successfully", todos)
  );
});