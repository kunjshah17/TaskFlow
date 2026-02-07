import { Router } from "express"
import { registerUser, loginUser, logOut } from "../controllers/user.controllers.js"
import { checkNewCredentials, checkLoginCredential } from "../middleware/validator.middleware.js";
import { authenticate, authenticateUser} from "../middleware/auth.middleware.js";
import { statusTodos } from "../controllers/view.controler.js";
import todoRouter from "./todo.routes.js"
import { upload } from "../middleware/multer.middleware.js";
import { uploadFile, removeProfilePhoto } from "../controllers/profile.controller.js";
import { refreshAccessToken } from "../controllers/user.controllers.js";

const router = Router();

router.post('/register', checkNewCredentials, registerUser);
router.post('/login', checkLoginCredential, loginUser);
router.post('/refresh_token', refreshAccessToken);

router.use(authenticate);

router.get('/:userId/view', authenticateUser, statusTodos);
router.use('/:userId/todos', authenticateUser, todoRouter);
router.post('/:userId/uploadProfilePhoto', authenticateUser, upload.single('profile'), uploadFile);
router.post('/:userId/removeProfilePhoto', authenticateUser, removeProfilePhoto);
router.post('/:userId/logout', authenticateUser, logOut)

export default router;