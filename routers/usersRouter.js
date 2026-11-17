import { Router } from "express";
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
} from "../controllers/usersController.js";

const router = Router();

const methodNotAllowed = (allowedMethods) => (req, res) => {
  res.set("Allow", allowedMethods.join(", "));
  res.status(405).json({
    message: `Method ${req.method} is not allowed on ${req.originalUrl}`,
    allowed: allowedMethods,
  });
};

// Paths are relative to the mount point ("/users" in server.js)
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

// Declared last: catches every other method on these paths
router.all("/", methodNotAllowed(["GET", "POST"]));
router.all("/:id", methodNotAllowed(["GET", "PUT", "DELETE"]));

export default router;
