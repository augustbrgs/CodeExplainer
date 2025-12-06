import "dotenv/config";
import express from "express";
import cors from "cors";
import ratelimit from "express-rate-limit";
import helmet from "helmet";

const app = express();
//security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
})
);
const limiter = ratelimit({
    windowMs: 15 * 60 * 1000, //15 minutos
    max: 100, //limite de 100 requests por IP
    message: "Excedido o limite de requisições do servidor, por favor tente novamente mais tarde."
});
app.use(limiter);
app.use(express.json({limit: '10mb'}));