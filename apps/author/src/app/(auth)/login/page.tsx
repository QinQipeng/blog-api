import { LoginForm } from "@/components/auth"
import { signin } from "@/lib/auth";


export default function Page() {
  return <LoginForm formAction={signin}/>
}

