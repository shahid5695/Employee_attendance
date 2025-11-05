const Attendance = require("../models/Attendance");

exports.checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split("T")[0];

    const existing = await Attendance.findOne({
      user: userId,
      date: { $gte: new Date(today), $lt: new Date(`${today}T23:59:59.999Z`) },
    });

    if (existing && existing.checkIn)
      return res.status(400).json({ message: "Already checked in today" });

    const attendance = await Attendance.create({ user: userId, checkIn: new Date() });
    res.status(201).json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split("T")[0];

    const attendance = await Attendance.findOne({
      user: userId,
      date: { $gte: new Date(today), $lt: new Date(`${today}T23:59:59.999Z`) },
    });

    if (!attendance || !attendance.checkIn)
      return res.status(400).json({ message: "You haven't checked in today" });

    if (attendance.checkOut)
      return res.status(400).json({ message: "Already checked out today" });

    attendance.checkOut = new Date();
    await attendance.save();

    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const records = await Attendance.find({ user: userId }).sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getAllAttendance = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const { date } = req.query;
    let filter = {};

    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(filter)
      .populate("user", "name email role")
      .sort({ date: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
