import auth from "../middleware/auth.middleware.ts";
import express from "express";
const router = express.Router();
import {
  updateUser,
  deleteUser,
  getUser,
} from "../controllers/user.controller.js";

router.use(auth); // Protect all routes after this middleware

router.get("/me", getUser);
router.patch("/update/me", updateUser);
router.delete("/delete/me", deleteUser);

export default router;
