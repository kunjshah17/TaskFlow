import { Router } from "express"
import { checkExistingTodo, checkNewTodo } from "../middleware/validator.middleware.js";
import { changeTodoStatus, createNewTodo, editTodo, getTodoDetails, hardDeleteTodo, softDeleteOrRecylceTodo, subTodos } from "../controllers/todo.controler.js";
const router = Router();

router.post("/createNewTodo", checkNewTodo, createNewTodo);
router.post('/editTodo', checkExistingTodo, editTodo);
router.post('/changeTodoStatus', checkExistingTodo, changeTodoStatus);
router.post('/softDeleteOrRecover', checkExistingTodo, softDeleteOrRecylceTodo);
router.post('/delete', checkExistingTodo, hardDeleteTodo);
router.get('/subTodoData', subTodos);
router.get('/details', getTodoDetails);

export default router;