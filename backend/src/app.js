import express from "express"
import cookieParser from "cookie-parser"

import cors from "cors"

const app = express();

app.use(cors({
  origin: (origin, callback) => {
    callback(null, true); // allow any origin
  },
  credentials: true
}));

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(cookieParser())

import userRouter from "../routes/user.routes.js"
import errorHandler from "../middleware/errorHandler.middleware.js"
import adminRouter from "../routes/admin.routes.js"

app.use("/api/v1/user", userRouter);
app.use("/api/v3/admin", adminRouter);

app.use(errorHandler);
export default app;