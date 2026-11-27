import express from "express";
import authRouter from "./routers/authRouter.js";
import usersRouter from "./routers/usersRouter.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandlers.js";
import { requireAuth } from "./middlewares/requireAuth.js";

const app = express();
const PORT = 3000;

app.use(express.json());

const confirmServerRunning = (req, res) => {
  res.json({
    status: "ok",
    message: "Server is running successfully",
  });
};

// --- Routes ---

app.get("/", confirmServerRunning);
app.use("/auth", authRouter);

// requireAuth guards the whole router: every /users route needs a token
app.use("/users", requireAuth, usersRouter);

// --- Error handling ---
// Must stay last: middlewares run in declaration order

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
