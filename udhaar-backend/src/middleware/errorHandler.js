function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return res.status(409).json({ error: "This phone number is already registered" });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Something went wrong" : err.message,
  });
}

module.exports = { errorHandler };
