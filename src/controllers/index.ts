import { type Request, Response } from "express";
import indexModel from "@/src/models/index"

const greetingGet = async (req: Request, res: Response) => {
  const msg = await indexModel.greeting()
  res.json(msg)
}

export {
  greetingGet
}