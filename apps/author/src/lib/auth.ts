'use server'
import { setSession } from "@/lib/session"
import { AuthFormState } from "@/lib/types";
import { redirect } from "next/navigation";

export async function signin(state: AuthFormState, formData: FormData) {
  "use server"
  const response = await fetch(`${process.env.API_URL}/login`, {
      method: "post",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        identifier: formData.get("identifier"),
        password: formData.get("password")
      })
  })
  
  const data = await response.json()
  if (!data.success) return {
    success: false,
    msg: Array.isArray(data.msg) ? data.msg : [data.msg]
  }

  await setSession(data.token);
  redirect("/");
}

// ============= Server Functions for Debugging and Testing Purposes =============
export async function logFormInput(formData: FormData) {
  console.log(formData)
}

export async function testConnection() {
  if (process.env.API_URL === undefined) {
    alert("Warning: API url not defined!")
    return
  }
  const res = await fetch(`${process.env.API_URL}/test?site=Author` as string, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return await res.json();
}