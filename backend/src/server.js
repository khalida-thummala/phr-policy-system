require('dotenv-safe').config({ allowEmptyValues: true });
const express = require("express");
const cors = require("cors");
const app = express();
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs (to allow for dashboard polling)
  message: "Security Protocol: Too many requests detected from this node. Please wait 15 minutes."
});

const authRoutes = require("./routes/auth.routes");
const policyRoutes = require("./routes/policy.routes");
const phrRoutes = require("./routes/phr.routes");
const statsRoutes = require("./routes/stats.routes");
const adminRoutes = require("./routes/admin.routes");

app.use(helmet());
app.use(limiter);
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/policy", policyRoutes);
app.use("/api/phr", phrRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/admin", adminRoutes);

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.send("PHR Policy Backend Running");
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
