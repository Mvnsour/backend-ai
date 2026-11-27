// Shared by the users and auth controllers

export const describeValue = (value) =>
  value === undefined ? "nothing" : JSON.stringify(value);

export const isJsonBodyMissing = (req, res) => {
  if (req.body !== undefined) {
    return false;
  }

  // req.is() returns null on a body-less request, so read the raw header
  const contentType = req.headers["content-type"] ?? "";

  if (contentType.includes("application/json")) {
    res.status(400).json({
      message: "Request body is required",
    });

    return true;
  }

  res.status(415).json({
    message: 'Content-Type must be "application/json"',
  });

  return true;
};
