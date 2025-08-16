import expressAsyncHandler from "express-async-handler";
import Message, { validateMessage } from "../models/message_model.js";
import User from "../models/user_model.js";
import cloudinary from "../lib/cloudinary.js";
import {io,getSocketId} from "../lib/socket.js";

export const getUsersinChat = expressAsyncHandler(async (req, res) => {
  const loggedUserId = req.user._id;
  const FiltterUsers = await User.find({ _id: { $ne: loggedUserId } }).select(
    "-password"
  );

  res.status(200).json(FiltterUsers);
});

export const getMessages = expressAsyncHandler(async (req, res) => {
  const { id } = req.params;
  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiverId: id },
      { sender: id, receiverId: req.user._id },
    ],
  }).sort({ createdAt: 1 });
  res.status(200).json(messages);
});

export const sendMessage = expressAsyncHandler(async (req, res) => {
  const { error } = validateMessage(req.body);
  if (error) {
    res.status(400).json({ message: error.details[0].message });
  }

  const { text, image } = req.body;
  let imageUrl;

  if (!text && !image) {
    return res.status(400).json({ message: "Message must have text or image" });
  }

  if (image) {
    try {
      const uploadResult = await cloudinary.uploader.upload(image, {
        upload_preset: "profilePic", // تأكد من اسم الـ preset
      });
      imageUrl = uploadResult.secure_url; // أو uploadResult.url حسب الـ response
    } catch (uploadError) {
      return res
        .status(400)
        .json({ message: "Failed to upload image: " + uploadError.message });
    }
  }
  const message = await Message.create({
    sender: req.user._id,
    receiverId: req.params.id,
    text: text || "",
    image: imageUrl || "",
    users: [req.user._id, req.params.id],
  });

  const receiverSocketId =getSocketId(req.params.id);
  if (receiverSocketId) {
    io.to(receiverSocketId).emit("newMessage", message);
  }


  res.status(200).json(message);
});
