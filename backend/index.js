const express = require("express");
const morgan = require("morgan");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
require("dotenv").config();

const userModel = require("./models/userModel");
const { hashPassword, createJwtForUser, getUserIdForJwt } = require("./utils");

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await userModel.create({
    email,
    password: await hashPassword(password),
  });

  res.status(201).json({ message: "User registered successfully", user });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await userModel.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = createJwtForUser(user._id, "1m");
  user.jwttoken = token;
  await user.save();

  res.json({ message: "Login successful", token });
});

app.post("/refresh-token", async (req, res) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ message: "Token is required" });
  }
  const userId = getUserIdForJwt(token);

  if (!userId) {
    return res.status(401).json({ message: "Invalid token" });
  }
  const newToken = createJwtForUser(userId, "7d");

  const user = await userModel.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  user.jwttoken = newToken;
  await user.save();

  res.json({ message: "Token refreshed successfully", token: newToken });
});

mongoose
  .connect(process.env.DB_URI, {
    dbName: "auth-db",
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Could not connect to MongoDB", err));

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});

app.on("close", () => {
  mongoose.connection.close(() => {
    console.log("MongoDB connection closed");
  });
});
