import express from "express";
import usersRouter from "./routers/usersRouter.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandlers.js";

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
app.use("/users", usersRouter);

// --- Error handling ---
// Must stay last: middlewares run in declaration order

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
