import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import { errorHandler, routeNotFound } from "./middleware/errorMiddleware.js";
import routes from "./routes/index.js";
import dbConnection from "./utils/connectDB.js";

dotenv.config();

dbConnection();

const port = process.env.PORT || 5000;

const app = express();

// ----------- CORS setup -----------
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:3001,https://fntaskme.netlify.app").split(",");

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true); // curl / mobile app
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

// Preflight requests
app.options("*", cors());

// ----------- Middleware -----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// app.use(morgan("dev"));

// ----------- Routes -----------
app.use("/api", routes);

// ----------- Health check route -----------
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Backend running fine" });
});

// ----------- Error handling -----------
app.use(routeNotFound);
app.use(errorHandler);

// ----------- Server listen -----------
app.listen(port, () => console.log(`Server listening on ${port}`));
