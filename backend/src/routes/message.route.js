import express from "express";
import {  checkAuth} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessages, getUsersinChat , sendMessage} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersinChat);
router.get("/:id", protectRoute, getMessages);

router.post("/send/:id", protectRoute, sendMessage);


export default router;
