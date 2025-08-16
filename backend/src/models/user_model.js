import mongoose from "mongoose";
import joi from "joi";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlenght: 6,
    },
    profilePic: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);

const validationUser = (user) => {
  const schema = joi.object({
    username: joi.string().min(3).max(30).required(),
    email: joi.string().email().required(),
    password: joi.string().min(6).required(),
  });
  return schema.validate(user);
};

function validateUserLogin(user) {
  const schema = joi.object({
    email: joi.string().min(8).max(100).required().email(),
    password: joi.string().min(6).required(),
  });
  return schema.validate(user);
}

function validateUpdateProfile(user) {
  const schema = joi.object({
    profilePic: joi.string(),
  });
  return schema.validate(user);
}

export { validationUser, validateUserLogin, validateUpdateProfile };
