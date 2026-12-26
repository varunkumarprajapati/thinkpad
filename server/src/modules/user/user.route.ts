import express from "express";
import auth from "../../middleware/auth.middleware.ts";
import { validateRequest } from "../../middleware/validate-request.ts";
import { redis } from "../../database/redis.ts";
import User from "./user.model.ts";
import { UserController } from "./user.controller.ts";
import { UserService } from "./user.service.ts";
import {
  deleteUserRequestSchema,
  getUserRequestSchema,
  updateUserRequestSchema,
} from "./user.schemas.ts";

const router = express.Router();
const userService = new UserService(User, redis);
const userController = new UserController(userService);

router.use(auth);
router.get(
  "/me",
  validateRequest(getUserRequestSchema),
  userController.getUser,
);
router.patch(
  "/update/me",
  validateRequest(updateUserRequestSchema),
  userController.updateUser,
);
router.delete(
  "/delete/me",
  validateRequest(deleteUserRequestSchema),
  userController.deleteUser,
);

export default router;
