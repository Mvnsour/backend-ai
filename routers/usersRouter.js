import { Router } from "express";
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
} from "../controllers/usersController.js";

const router = Router();

// Returns a handler that rejects any method outside the allowed list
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

// POST is used to create a new resource, in this case a user
router.post("/", createUser);

// PUT replaces the whole resource identified by the id
router.put("/:id", updateUser);

// DELETE removes the resource identified by the id
router.delete("/:id", deleteUser);

// Declared last: any other method on these paths is rejected
router.all("/", methodNotAllowed(["GET", "POST"]));
router.all("/:id", methodNotAllowed(["GET", "PUT", "DELETE"]));

export default router;
