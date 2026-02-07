import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js"
import { Todos } from "../models/todos.models.js";
import ApiResponse from "../utils/apiResponse.js";

export const adminDashboard = asyncHandler(async (req, res) => {

  const totalUsers = await User.countDocuments({role : "user"});
  const status = await Todos.aggregate([
    {
      $facet: {
        completedTodos: [
          { $match: { isCompleted: true, isDeleted: false } },
          { $count: "count" }
        ],
        pendingTodos: [
          { $match: { isCompleted: false, isDeleted: false } },
          { $count: "count" }
        ],
        archiveTodos: [
          { $match: { isDeleted: true } },
          { $count: "count" }
        ]
      }
    }
  ])
  const response = {
    totalUsers,
    completedTodos: status[0].completedTodos[0]?.count || 0,
    pendingTodos: status[0].pendingTodos[0]?.count || 0,
    archiveTodos: status[0].archiveTodos[0]?.count || 0
  };
  res.status(200).json(
    new ApiResponse(200, "Admin Dashboard fetch sucessfully", response)
  )
})
export const userManagement = asyncHandler(async (req, res) => {

  const users = await User.find({ role: { $ne: 'admin' } }, { fullName: 1, email: 1 });

  const todoStats = await Todos.aggregate([
    {
      $group: {
        _id: "$createdBy",

        completedTodos: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$isCompleted", true] },
                  { $eq: ["$isDeleted", false] }
                ]
              },
              1,
              0
            ]
          }
        },

        pendingTodos: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$isCompleted", false] },
                  { $eq: ["$isDeleted", false] }
                ]
              },
              1,
              0
            ]
          }
        },

        archiveTodos: {
          $sum: {
            $cond: [{ $eq: ["$isDeleted", true] }, 1, 0]
          }
        }
      }
    }
  ]);

  const statsMap = new Map();

  for (const stat of todoStats) {
    statsMap.set(stat._id.toString(), stat);
  }

  const response = users.map(user => {
    const stats = statsMap.get(user._id.toString()) || {};

    return {
      _id: user._id,
      email: user.email,
      fullName: user.fullName,
      completedTodos: stats.completedTodos || 0,
      pendingTodos: stats.pendingTodos || 0,
      archiveTodos: stats.archiveTodos || 0
    };
  });

  res.status(200).json(
    new ApiResponse(200, "Users data fetched successfully", response)
  );
});
