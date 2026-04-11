import 'dotenv/config';
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fs from "fs";
import path from "path";
import { createServer } from "http";
import { connectDB } from "./src/config/db.js";
import { connectRedis } from "./src/config/redis.js";

// Routes
import authRoutes from "./src/routes/auth.route.js";
import adminRoutes from "./src/routes/admin.route.js";
import staffRoutes from "./src/routes/staff.route.js";
import studioRoutes from "./src/routes/studio.route.js";
import equipmentRoutes from "./src/routes/equipment.route.js";
import serviceRoutes from "./src/routes/service.route.js";
import uploadRoutes from "./src/routes/upload.route.js";
import setDesignRoutes from "./src/routes/setDesign.route.js";
import searchRoutes from "./src/routes/search.route.js";
import contactRoutes from "./src/routes/contact.route.js";
import blogRoutes from "./src/routes/blog.route.js";

import logger from "./src/utils/logger.js";
import { errorHandler, notFoundHandler } from "./src/middlewares/errorHandler.js";
import { validateEnvironmentVariables } from "./src/utils/helpers.js";

// Validate required environment variables
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI', 'EMAIL_USER', 'EMAIL_PASS'];
if (!validateEnvironmentVariables(requiredEnvVars)) {
  process.exit(1);
}

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 8000;

app.set('trust proxy', 1);

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

connectDB();
connectRedis();

// Ensure upload temp directory exists
const uploadTempDir = path.join(process.cwd(), 'uploads', 'temp');
if (!fs.existsSync(uploadTempDir)) {
  fs.mkdirSync(uploadTempDir, { recursive: true });
  logger.info('Created uploads/temp directory');
}

// Map routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/studios", studioRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/set-designs", setDesignRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/blogs", blogRoutes);

app.get("/", (req, res) => {
  res.send("🚀 S+ Studio CMS API is running...");
});

// 404 handler - must be after all routes
app.use(notFoundHandler);

// Global error handler - must be last
app.use(errorHandler);

const initServer = async () => {
  try {
    server.listen(PORT, () => {
      logger.success(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
};

initServer();
