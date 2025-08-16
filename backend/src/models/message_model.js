import mongoose from "mongoose";
import joi from "joi";
import e from "express";

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: false,
    },
    image: {
      type: String,
      required: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);

function validateMessage(message) {
  const schema = joi

    .object({
      text: joi.string().allow("").optional(),
      image: joi.string().allow("").optional().allow(null),
    })
    .custom((value, helpers) => {
      if (value.text === "" && value.image === "") {
        return helpers.error("any.required");
      }
      return value;
    });

  return schema.validate(message);
}

export { validateMessage };
