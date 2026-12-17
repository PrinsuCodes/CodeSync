import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js';
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import cookieParser from 'cookie-parser';

dotenv.config();

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;

//middleware
app.use(cors({origin: process.env.CLIENT_URL,credentials: true,}));
app.use(express.json());
app.use(cookieParser());

// DB connection
connectDB();

// API endpoints
app.use('/api/auth',authRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/stats", statsRoutes);

app.get('/',(req,res)=>{
    res.send("Hello from server");
});

app.listen(PORT,()=>console.log(`server at PORT: ${PORT}`));