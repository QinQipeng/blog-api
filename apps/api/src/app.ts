import 'dotenv/config';

import express, { type Request, Response, NextFunction} from "express";
import routers from "./routes/index"
import cors from "cors"
import path from "node:path";
import "@/api/src/auth/passport"
import { strategy as JwtStrategy } from "@/api/src/auth/passport";
import passport from "passport";

const app = express();
app.get("/test", (req: Request<any, any, any, { site: string }>, res: Response) => {
  console.log(`Received call from the ${req.query.site} frontend`)
  res.json({ success: true, msg: "Connection successful from the blog api"})
})

passport.use(JwtStrategy);

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(import.meta.dirname, "public")));

app.use("/", routers.usersRouter)
app.use("/posts", routers.postsRouter)
app.use("/comments", routers.commentsRouter)


const PORT = process.env.API_PORT;
app.listen(PORT, (error) => {
    if (error) throw error;
    console.log(`Blog API - listening on port ${PORT}!`);
})

app.use((err: Error, req: Request, res: Response, next: NextFunction) =>{
  console.error(err)
  res.status(500).json({ success: false, msg: err.message })
})