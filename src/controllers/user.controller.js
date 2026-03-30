const userService = require("../services/userService");

exports.getUser = async (req, res) => {
  return res.json(req.user);
};

exports.updateUser = async (req, res) => {
  await userService.updateUser({ _id: req.user.userId, ...req.body });
  res.json({ message: "User updated successfully" });
};

exports.deleteUser = async (req, res) => {
  await userService.deleteUser(req.user.userId);
  res.status(204).json();
};
