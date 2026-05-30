import { Router } from "express";
import {
   getMeController,
  loginController,
  logoutController,
  registerController,
  verifyEmailController,
} from "../controllers/auth.controller.js";
import {
  loginValidator,
  registerValidator,
} from "../validators/auth.validator.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", registerValidator, registerController);

authRouter.post("/login", loginValidator, loginController);

authRouter.post("/logout", logoutController);

authRouter.get("/get-me", authMiddleware, getMeController);

authRouter.get("/verify-email", verifyEmailController);

export default authRouter;
