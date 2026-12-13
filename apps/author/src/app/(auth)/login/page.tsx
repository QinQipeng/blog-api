"use client"

import { CircleExclamationPoint, CircleLetterJIcon, Lock } from "lucide-react";
import Link from "next/link";
import { signin } from "@/app/actions/auth"
import { ReactElement, useActionState } from "react";


export function InputSection({
  type,
  labelName,
  name,
  options,
}: {
  type: string;
  labelName: string;
  name: string;
  options?: {
    placeholder?: string,
    description?: string,
    contraints?: {[key: string]: string}
  };
}): ReactElement {
  return (
    <div className="self-stretch flex flex-1 flex-col items-start gap-2 text-ink text-left text-base">
      <label
        htmlFor={name}
        className="self-stretch relative leading-5 font-semibold"
      >
        {labelName}
      </label>
      <input
        className="self-stretch h-11 rounded-lg bg-gray-100 border-dimgray border-solid border box-border overflow-hidden shrink-0 flex items-center py-0 px-2 text-base indent-2"
        id={name}
        type={type}
        name={name}
        placeholder={options?.placeholder}
        required
        {...options?.contraints}
      />
      {
        options?.description && <div className="self-stretch relative leading-5 text-dimgray">{options?.description}</div>
      }
    </div>
  );
}

export default function Login() {
  const [state, action, pending] = useActionState(signin, undefined);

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
        <button
          type="submit"
          disabled={pending}
          className="self-stretch rounded-lg bg-khaki flex items-center justify-center py-2.5 px-5 box-border min-h-11 text-base disabled:opacity-80"
        >
          <span className="relative leading-6 font-medium">
            Log in to Studio
          </span>
        </button>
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
    </div>
  );
}
