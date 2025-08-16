import crypto from "crypto";
import bcrypt from "bcrypt";
import User from "../models/user_model.js";
import {
  validationUser,
  validateUserLogin,
  validateUpdateProfile,
} from "../models/user_model.js";
import { generateToken } from "../lib/utiles.js";

import expressAsyncHandler from "express-async-handler";

import cloudinary from "../lib/cloudinary.js";

export const register = expressAsyncHandler(async (req, res) => {
  //Validation
  const { error } = validationUser(req.body);
  if (error) {
    res.status(400).json({ message: error.details[0].message });
  }

  //Check if user already exists
  const user = await User.findOne({ email: req.body.email });
  if (user) {
    return res.status(400).json({ message: "User already exists" });
  }

  //Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(req.body.password, salt);

  //Create user
  const newUser = new User({
    username: req.body.username,
    email: req.body.email,
    password: hashedPassword,
  });

  if (newUser) {
    generateToken(newUser._id, res);
    const user = await newUser.save();
    res.status(201).json({
      success: true,
      message: "User created successfully",
      user,
    });
  } else {
    res.status(400).json({ message: "User not created" });
  }
});

export const login = expressAsyncHandler(async (req, res) => {
  //Validation
  const { error } = validateUserLogin(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  //check if user exist
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(400).json({ message: "user not exist" });
  }

  //check password
  const validPassword = await bcrypt.compare(req.body.password, user.password);
  if (!validPassword) {
    return res.status(400).json({ message: "Invalid password or email" });
  }

  generateToken(user._id, res);
  res.status(200).json({
    success: true,
    message: "Login successful",
    user, // أو data: user
  });
});

export const logout = (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "strict",
    maxAge: 0,
  });
  res.status(200).json({ message: "Logout successful" });
};

export const updateProfile = expressAsyncHandler(async (req, res) => {
  const { error } = validateUpdateProfile(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const user_id = req.user._id;
  const { profilePic } = req.body;

  if (!profilePic) {
    return res.status(400).json({ message: "Profile picture is required" });
  }

  const updatedData = await cloudinary.uploader.upload(profilePic);
  const updateUser = await User.findOneAndUpdate(
    { _id: user_id },
    { profilePic: updatedData.secure_url },
    { new: true }
  );

  if (!updateUser) {
    return res.status(404).json({ message: "User not found" });
  }
  res.status(200).json(updateUser);
});

export const checkAuth = expressAsyncHandler(async (req, res) => {
  res.status(200).json(req.user, { message: "User authenticated" });
});
