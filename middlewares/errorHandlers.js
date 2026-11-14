// Runs when no route above matched: the URL itself does not exist
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
};

// Four parameters is what makes Express treat this as the error handler
export const errorHandler = (err, req, res, next) => {
  // express.json() throws this when the body is not parsable JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Request body is not valid JSON",
    });
  }

  // Body larger than the parser limit
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large",
    });
  }

  // Logged on the server, never sent to the client: a stack trace leaks
  // file paths and internals
  console.error(err);

  res.status(err.status ?? 500).json({
    message: "Internal server error",
  });
};
