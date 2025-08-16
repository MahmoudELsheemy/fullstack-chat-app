import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import User from "../models/user_model.js";

export const protectRoute = asyncHandler(async (req, res, next) => {
  //get token from cookie
  const token = req.cookies.jwt;

  if (token) {
    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decode._id).select("-password");
      next();
    } catch (error) {
      res.status(401).json({
        success: false,
        message: "Not authorized, token failed",
      });
    }
  } else {
    res.status(401).json({
      success: false,
      message: "Not authorized, not provided token",
    });
  }
});
