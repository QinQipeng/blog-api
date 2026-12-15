"use client"
import Image from "next/image";
import 'dotenv/config';
import Button from "@blog-api/ui/button"
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { useUser } from "@/components/auth";


export default function Home() {
  const { user } = useUser();

  return <main>
    <h1>Welcome, {user.username}</h1>
  </main>;
}
