import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoutes from "./routes/user.routes.js";
import cookieParser from "cookie-parser";
dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(cors(
    {
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST','PUT','DELETE'],
        allowedHeaders: ['Content-Type','Authorization'],
        credentials: true
    }
));

const port = process.env.PORT||3000;

app.get('/', (req, res) => {
    res.send('Hello World!')
})
app.use('/api/v1/users', userRoutes);

connectDB();
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
}) 