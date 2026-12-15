"use client"

import { CircleExclamationPoint, Lock } from "lucide-react";
import Link from "next/link";
import { createContext, ReactNode, use, useActionState } from "react";
import { Button, InputGroup, InputSection, ToggleInput } from "./ui";
import { type User } from "@blog-api/api";

const UserContext = createContext<Promise<User> | null>(null)

export function UserProvider({
  userPromise,
  children,
}: {
  userPromise: Promise<User>
  children: ReactNode
}) {
  return <UserContext value={userPromise}>{children}</UserContext>
}

export function useUser(): User {
  const userPromise = use(UserContext);
  if(!userPromise) {
    throw new Error("useUser must be used witihin a UserProvider");
  }
  return use(userPromise);
}

export function LoginForm({ formAction } : { formAction: (state: any, formData: FormData) => Promise<any> }){
  const [state, action, pending] = useActionState(formAction, undefined);

  return (
    <div className="w-3/5 overflow-hidden flex flex-col items-start gap-6 text-ink">
      {
        !pending && state === undefined  && 
        <div className="rounded-2xl bg-sky-100 text overflow-hidden flex items-center py-3 px-4 gap-3 text-sm">
          <Lock className="size-4 relative text-sky-700" />
          <p className="flex-1 relative leading-5">
            Author Studio is for signed-in writers only. Log in to continue to
            your posts.
          </p>
        </div>
      }
      {
        state?.success == false && 
        <div className="self-stretch rounded-2xl bg-[#fce8e6] overflow-hidden flex items-start py-3 px-4 gap-3 text-sm box-border gap-2 text-left text-[#862321]">
          <CircleExclamationPoint className="size-4 relative text-[#862321]" />
          <div className="flex-1 overflow-hidden flex flex-col items-start gap-1">
            <div className="self-stretch flex-1 relative leading-5 font-medium">Failed to log in:</div>
            <ul className="m-0 font-inherit text-[length:inherit] pl-[1.357rem] leading-[1.429rem]">
              {
                (state?.msg as Array<string>).map((err) => <li className="my-[undefined] mx-[undefined] leading-[false]">{err}</li>)
              }
            </ul>
          </div>
        </div>
      }
      <h1 className="relative pt-2 text-3xl tracking-normal leading-8 font-semibold">
        Log in
      </h1>
      <form className="self-stretch flex flex-col items-start gap-4" action={action}>
        <InputSection
          type="text"
          labelName="Email or username"
          name="identifier"
          options={{placeholder: "example@gmail.com"}}
        />
        <InputSection type="password" labelName="Password" name="password" />
        <Button isPending={pending} descrpt="Log in to Studio"/>
      </form>
      <div className="self-stretch relative text-base leading-6 text-dimgray">
        {"No account yet? "}
        <Link
          href="/signup"
          className="relative text-base underline leading-6 text-sky-700"
        >
           Create one
        </Link>
        {" — it works on both sites."}
      </div>
    </div>)
}


export function SignupForm({ formAction } : { formAction: (state: any, formData: FormData) => Promise<any> }){
  const [state, action, pending] = useActionState(formAction, undefined);
  return (
    <div className="max-w-3/5 overflow-hidden flex flex-col items-start gap-4">
      <div className="self-stretch overflow-hidden flex flex-col items-start gap-2">
        <h1 className="self-stretch relative leading-9 font-semibold text-ink">
          Create an account
        </h1>
        <p className="self-stretch relative text-base leading-7 text-dimgray">
          One account works on the Reader site and in Author Studio.
        </p>
      </div>
      <form
        className="self-stretch overflow-hidden flex flex-col items-start gap-4 text-sm"
        action={action}
      >
        <InputSection
          type="email"
          labelName="Email"
          name="email"
          options={{ placeholder: "example@gmail.com" }}
        />
        <InputGroup>
          <InputSection
            type="text"
            labelName="Username"
            name="username"
            options={{
              description:
                "3~20 letters and numbers. Spaces, '-' and '_' are allowed.",
              contraints: { minLength: "3", maxLength: "20" },
            }}
          />
          <InputSection
            type="tel"
            labelName="Phone"
            name="phone"
            options={{
              description: "A Hong Kong or mainland China mobile number.",
              placeholder: "+852 12345678"
            }}
          />
        </InputGroup>
        <InputGroup>
          <InputSection
            type="number"
            labelName="Age"
            name="age"
            options={{
              contraints: { min: "12", max: "120" },
            }}
          />
          <ToggleInput
            labelName="Gender"
            name="gender"
            options={[
              { val: "male", text: "Male" },
              { val: "female", text: "Female" },
              { val: "unknown", text: "Prefer not to say" },
            ]}
          />
        </InputGroup>
        <InputSection
          type="password"
          labelName="Password"
          name="password"
          options={{
            description:
              "At least 8 characters, with one uppercase letter, one number and one symbol.",
            contraints: { minLength: "8" },
          }}
        />
        <button
          type="submit"
          className="self-stretch rounded-lg bg-khaki flex items-center justify-center py-2.5 px-5 box-border min-h-11"
        >
          <span className="relative leading-6 font-medium text-ink">Create account</span>
        </button>
      </form>
      <div className="self-stretch relative text-base leading-6 text-dimgray">
        {"Have an account? "}
        <Link
          href="/login"
          className="relative text-base underline leading-6 text-sky-700"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
