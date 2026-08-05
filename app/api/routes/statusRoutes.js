import express from "express";

const router = express.Router();

router.get("/status", async (req, res) => {
  try {
    await req.app.locals.prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      status: "OK",
      message: "Server and databases are healthy",
    });
  } catch (error) {
    req.app.locals.logger.error("Status check failure:", error);
    return res.status(503).json({ status: "Error", message: "Database connection failed" });
  }
});

export default router;
