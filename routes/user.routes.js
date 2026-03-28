import express from "express";
import { getProfile, login, logout, register, verify} from "../controllers/user.controller.js";
import isLoggedIn from "../middleware/isloggedin.js";

const router = express.Router();

router.post("/register",register);

router.get("/verify/:token",verify);
router.get("/profile", isLoggedIn, getProfile);
router.post("/login",login);
router.get("/logout",isLoggedIn,logout);
export default router;
