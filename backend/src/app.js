/*************  ✨ Windsurf Command ⭐  *************/

import express from "express";
import dotenv from "dotenv";
import authRoute from "./routes/auth.route.js";
import { connectDB } from "./lib/db.js";
import morgan from "morgan";
import globalEroor from "./middleware/Error.middleware.js";
import { ApiError } from "./lib/api_Erorr.js";
import cookieParser from "cookie-parser";
import messageRoute from "./routes/message.route.js";
import { server, app } from "./lib/socket.js";
import cors from "cors";
import path from "path";

dotenv.config();
const __dirname = path.resolve();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//middleware
app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`mode:  ${process.env.NODE_ENV}`);
}

//connect to db
connectDB();

//routes
app.use("/api/auth", authRoute);
app.use("/api/messages", messageRoute);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

app.use((req, res, next) => {
  const error = new Error(`Resource not found at ${req.originalUrl}`);
  error.status = 404;
  next(error);
});

//error middleware
app.use(globalEroor);

//event >> list >> callback_err (external express)
process.on("unhandledRejection", (err) => {
  console.log(`Error: ${err.name} | ${err.message}`);
  server.close(() => {
    console.log(`Shutting down the server due to unhandled promise rejection`);
    process.exit(1);
  });
});

const port = process.env.PORT || 5001;
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
