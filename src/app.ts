import express, { type Request, Response, NextFunction} from "express";
import routers from "./routes/index"
import cors from "cors"
import path from "node:path";
import "@/src/auth/passport"
import { strategy as JwtStrategy } from "@/src/auth/passport";
import passport from "passport";

const app = express();

passport.use(JwtStrategy);

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(import.meta.dirname, "public")));

app.use("/users", routers.usersRouter)
app.use("/posts", routers.postsRouter)
app.use("/comments", routers.commentsRouter)

const PORT = 3000;
app.listen(PORT, (error) => {
    if (error) throw error;

    console.log(`Blog API - listening on port ${PORT}!`);
})

app.use((err: Error, req: Request, res: Response, next: NextFunction) =>{
  console.error(err)
  res.status(500).json({ success: false, msg: err.message})
})