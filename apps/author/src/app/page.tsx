import Image from "next/image";
import 'dotenv/config';
import Button from "@blog-api/ui/button"
import { redirect } from "next/navigation";
import { getCurrentUserDTO } from "@/lib/dto";


export default async function Home() {
  const user = await getCurrentUserDTO();

  return <main>
    <h1>Welcome, {user.username}</h1>
  </main>;
}
