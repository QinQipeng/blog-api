import express from "express";
import { usersRouter } from "./routes/index"
import cors from "cors"
import path from "node:path";
import "@/src/auth/passport"

const app = express();

app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(import.meta.dirname, "public")));
app.use(cors())

app.use("/users", usersRouter)

const PORT = 3000;
app.listen(PORT, (error) => {
    if (error) throw error;

    console.log(`Blog API - listening on port ${PORT}!`);
})