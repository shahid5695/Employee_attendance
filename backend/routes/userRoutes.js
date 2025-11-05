const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getAllUsers);           // Get all users
router.put("/:id", protect, updateUser);         // Update user
router.delete("/:id", protect, deleteUser);      // Delete user

module.exports = router;
