import { Router } from "express"
import { authenticate, authenticateAdmin} from "../middleware/auth.middleware.js";
import { adminDashboard, userManagement } from "../controllers/admin.controller.js";
import { uploadFile } from "../controllers/profile.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { logOut } from "../controllers/user.controllers.js";
import ApiError from "../utils/apiError.js";

const router = Router();

router.use(authenticate);
router.get("/dashboard",authenticateAdmin, adminDashboard);
router.get('/userManagement',authenticateAdmin,  userManagement);
router.post('/uploadProfilePhoto',authenticateAdmin,upload.single('profile'), uploadFile);
router.post('/logout',authenticateAdmin,logOut)

export default router