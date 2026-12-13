// "use cache"
import 'server-only'

import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { decrypt } from './session'
import { JWTPayload } from "jose"
import "dotenv/config";

export const verifySession = cache(async () => {
  const token = (await cookies()).get('access_token')?.value
  const payload = await decrypt(token);
  const { sub: userId } = (payload as JWTPayload);

  if (!userId) {
    redirect('/login')
  }

  return { isAuth: true, userId: userId, jtwToken: token }
})

export const getUser = cache(async () => {
  const { isAuth, userId, jtwToken} = await verifySession()
  if (!isAuth) return null

  try {
    const data = await fetch(`${process.env.API_URL}/user/${userId}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${jtwToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store"
    })

    return (await data.json())
  } catch (error) {
    console.log('Failed to fetch user')
    return null
  }
})