import { LoginForm } from "@/components/auth"
import { setSession } from "@/lib/session"
import { AuthFormState } from "@/lib/types";
import { redirect } from "next/navigation";

async function signin(state: AuthFormState, formData: FormData) {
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

export default function Page() {
  return <LoginForm formAction={signin}/>
}

