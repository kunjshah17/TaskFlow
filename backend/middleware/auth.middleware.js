import jwt from "jsonwebtoken";
import ApiError from "../utils/apiError.js";
export const authenticate = (req, _, next) => {

   const accessToken = req.cookies.accessToken;
   if (!accessToken) {
      throw new ApiError(400, "Access Token not found");
   }
   let decoded;
   try {
      decoded = jwt.verify(accessToken, process.env.ACCESS_SECRET);
   }
   catch {
      throw new ApiError(401, "Unauthorized request");
   }
   req.user = decoded;
   next();
}

export const authenticateUser = (req,_,next) => {
   const { id: requestBy, role } = req.user;
   const userId = req.params.userId;
   if ((userId !== requestBy) || (role !== "user")) {
      throw new ApiError(403, "Not authorized to access this page");
   }
   next();
}
export const authenticateAdmin = (req,_,next) => {
   console.log(req.user);
   const {  role } = req.user;
   if ((role !== "admin")) {
      throw new ApiError(403, "Not authorized to access this page");
   }
   next();
}

