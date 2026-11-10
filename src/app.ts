import express from "express";
import indexRouter from "./routes/index"
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json())
app.use(indexRouter)

const PORT = 3000;
app.listen(PORT, (error) => {
    if (error) throw error;

    console.log(`Express Node Template - listening on port ${PORT}!`);
})