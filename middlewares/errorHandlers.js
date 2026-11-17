export const notFoundHandler = (req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
};

// Four parameters: that is how Express identifies an error handler
export const errorHandler = (err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Request body is not valid JSON",
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large",
    });
  }

  // Logged, never returned: a stack trace leaks paths and internals
  console.error(err);

  res.status(err.status ?? 500).json({
    message: "Internal server error",
  });
};
