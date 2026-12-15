import 'server-only'
import { redirect } from 'next/navigation'
import { getSession } from './session'
import "dotenv/config";
import { User } from '@blog-api/api';

export async function getCurrentUser(): Promise<User> {
  'use cache: private'
  const { isAuth, userId, jtwToken} = await getSession()
  if (!isAuth) redirect("/login");

  try {
    const data = await fetch(`${process.env.API_URL}/user/${userId}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${jtwToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store"
    })

    const user = await data.json();
    if (!user) redirect("/login");

    return user;
  } catch (error) {
    console.log('Failed to fetch user: ' + (error as Error).message)
    return null
  }
}