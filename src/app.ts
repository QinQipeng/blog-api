import express from "express";
import indexRouter from "./routes/index"

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(indexRouter)

const PORT = 3000;
app.listen(PORT, (error) => {
    if (error) throw error;

    console.log(`Express Node Template - listening on port ${PORT}!`);
})