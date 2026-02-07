import { asyncHandler } from "../utils/asyncHandler.js";
import { Todos } from "../models/todos.models.js"
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js"
import Queue from "../utils/queue.utils.js";
import mongoose from "mongoose";

const validateParentTodo = async (parentTodo, createdBy) => {
    if (!mongoose.isValidObjectId(parentTodo)) {
        throw new ApiError(400, "Invalid parent Todo ID");
    }
    const parent = await Todos.findById(parentTodo);
    if (!parent) {
        throw new ApiError(404, "Parent todo not found")
    }
    if (!parent.createdBy.equals(createdBy)) {
        throw new ApiError(403, "Parent todo not created by requested user");
    }
}
export const subTodos = asyncHandler(async (req, res) => {
    const id = req.body._id;
    const child = await Todos.find({
        parentTodo: id
    }).lean();
    return res.status(200).json(
        new ApiResponse(200, "sub todos fetch successfully", child)
    )
})
const findChildTodos = async (parentTodoId) => {
    const todo = new Queue();
    let allChildTodos = [];

    todo.push(parentTodoId);
    allChildTodos.push(parentTodoId);

    while (todo.size() > 0) {

        const currentId = todo.top();
        todo.pop();

        const childTodos = await Todos.find({
            parentTodo: currentId
        }, { _id: 1 }).lean();

        for (let value of childTodos) {
            todo.push(value._id);
            allChildTodos.push(value._id);
        }
    }

    return allChildTodos;
}
const changeParentTodos = async (childTodoId, field) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        let parent = childTodoId;
        while (parent) {
            const current = await Todos.findByIdAndUpdate(parent, { [field]: false }, { new: true, select: "parentTodo", session });
            if (!current) break;
            parent = current.parentTodo;
        }
        await session.commitTransaction();
    }
    catch (error) {
        await session.abortTransaction();
        throw new ApiError(500, "Internal Server error");
    }
    finally {
        session.endSession();
    }

}
const changeChildTodo = async (allChildTodos, field) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {

        const result = await Todos.bulkWrite([
            {
                updateMany: {
                    filter: { _id: { $in: allChildTodos } },
                    update: { $set: { [field]: true } }
                }
            }
        ], { session })

        await session.commitTransaction();
        return result;
    }
    catch (error) {
        await session.abortTransaction();
        throw new ApiError(500, "Internal Server error");
    }
    finally {
        session.endSession();
    }
}

const deleteChildTodo = async (allChildTodos) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {

        const result = await Todos.bulkWrite([
            {
                deleteMany: {
                    filter: { _id: { $in: allChildTodos } }
                }
            }
        ], { session })

        await session.commitTransaction();
        return result;
    }
    catch (error) {
        await session.abortTransaction();
        throw new ApiError(500, "Internal Server error");
    }
    finally {
        session.endSession();
    }
}

export const createNewTodo = asyncHandler(async (req, res) => {
    const { description, deadline, priority, notes, parentTodo, createdBy } = req.body;
    const { id, role } = req.user;
    if (parentTodo) {
        await validateParentTodo(parentTodo, id)
    }
    if (id !== createdBy) {
        throw new ApiError(403, "Not authorized to create this todo");
    }
    const newTodo = await Todos.create({ description, deadline, priority, notes, parentTodo, createdBy });
    const response = newTodo.toJSON();

    res.status(200).json(
        new ApiResponse(200, "Todo added successfully", response)
    )
})

export const editTodo = asyncHandler(async (req, res) => {
    const { description, deadline, priority, notes, _id } = req.body;
    const { id: requestBy, role } = req.user;

    if (!mongoose.isValidObjectId(_id)) {
        throw new ApiError(400, "Invalid Todo ID");
    }

    const todo = await Todos.findById(_id);
    if (!todo) {
        throw new ApiError(404, "Todo not found");
    }

    if (!(todo.createdBy.equals(requestBy)) || role === "admin") {
        throw new ApiError(403, "Not Authorized to edit this todo")
    }

    todo.description = description;
    todo.deadline = deadline;
    todo.priority = priority;
    todo.notes = notes;
    const response = await todo.save();

    res.status(200).json(
        new ApiResponse(200, "Todo edited successfully", response)
    )
})

export const changeTodoStatus = asyncHandler(async (req, res) => {
    const { isCompleted, _id } = req.body;
    const { id: requestBy, role } = req.user;

    if (!mongoose.isValidObjectId(_id)) {
        throw new ApiError(400, "Invalid Todo ID");
    }

    const todo = await Todos.findById(_id);
    if (!todo) {
        throw new ApiError(404, "Todo not found");
    }

    if (todo.isCompleted == isCompleted) {
        throw new ApiError(400, "Todo already in requested status");
    }

    if (!todo.createdBy.equals(requestBy) || role === "admin") {
        throw new ApiError(403, "Not authorized to change status of this todo")
    }
    let response = null;
    if (isCompleted) {
        const childTodos = await findChildTodos(_id);
        response = await changeChildTodo(childTodos, "isCompleted");
    }
    else {
        await changeParentTodos(_id, "isCompleted");
    }
    return res.status(200).json(
        new ApiResponse(200, "Todo status changed successfully", response)
    )
})

export const softDeleteOrRecylceTodo = asyncHandler(async (req, res) => {
    const { _id, isDeleted } = req.body;
    const { id: requestBy, role } = req.user;

    if (!mongoose.isValidObjectId(_id)) {
        throw new ApiError(400, "Invalid Todo ID");
    }

    const todo = await Todos.findById(_id);
    if (!todo) {
        throw new ApiError(404, "Todo not found");
    }

    if (todo.isDeleted == isDeleted) {
        throw new ApiError(400, isDeleted ? "Todo is already in archive" : "Todo is not present in archive");
    }

    if (!todo.createdBy.equals(requestBy) || role === "admin") {
        throw new ApiError(403, isDeleted ? "Not authorized to recycle this todo" : "Not authorized to archive this todo")
    }
    let response = null;
    if (isDeleted) {
        const childTodos = await findChildTodos(_id);
        response = await changeChildTodo(childTodos, "isDeleted");
    }
    else {
        await changeParentTodos(_id, "isDeleted");
    }

    res.status(200).json(
        new ApiResponse(200, isDeleted ? "Todo archived successfully" : "Todo recycled successfully", response)
    )
})

export const hardDeleteTodo = asyncHandler(async (req, res) => {
    const { _id } = req.body;
    const { id: requestBy, role } = req.user;

    if (!mongoose.isValidObjectId(_id)) {
        throw new ApiError(400, "Invalid Todo ID");
    }

    const todo = await Todos.findById(_id);
    if (!todo) {
        throw new ApiError(404, "Todo not found");
    }

    if (!todo.createdBy.equals(requestBy) || role === "admin") {
        throw new ApiError(403, "Not authorized to delete this todo")
    }

    const childTodos = await findChildTodos(_id);
    const response = await deleteChildTodo(childTodos);

    res.status(200).json(
        new ApiResponse(200, "Todo deleted successfully", response)
    )
})

export const getTodoDetails = asyncHandler(async (req, res) => {
    const { todoId } = req.query;
    const { id: requestBy } = req.user;

    if (!mongoose.isValidObjectId(todoId)) {
        throw new ApiError(400, "Invalid Todo ID");
    }

    const currentTodo = await Todos.findById(todoId).lean();
    if (!currentTodo) {
        throw new ApiError(404, "Todo not found");
    }

    // Check Authorization (assuming user can only see their own todos)
    if (!currentTodo.createdBy.equals(requestBy)) {
        throw new ApiError(403, "Not authorized to view this todo");
    }

    // 1. Get Sub-Todos
    const subTodos = await Todos.find({ parentTodo: todoId }).lean();

    // 2. Get Parent Context
    let parentContext = null;
    if (currentTodo.parentTodo) {
        const parentTodo = await Todos.findById(currentTodo.parentTodo).lean();
        // Siblings = children of the parent (excluding current one effectively, or strictly all children)
        const siblings = await Todos.find({ parentTodo: currentTodo.parentTodo }).lean();

        parentContext = {
            parent: parentTodo,
            siblings: siblings
        };
    }

    const response = {
        todo: currentTodo,
        subTodos,
        parentContext
    };

    res.status(200).json(
        new ApiResponse(200, "Todo details fetched successfully", response)
    )
})