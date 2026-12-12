import { Lock } from "lucide-react";
import Link from "next/link";
import { ReactElement } from "react";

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

export async function logFormInput(formData: FormData) {
  'use server'
  console.log(formData)
}

export default function Login() {
  return (
    <div className="min-w-1/2 max-w-3/5 overflow-hidden flex flex-col items-start gap-6 text-ink">
      <div className="self-stretch rounded-2xl bg-sky-100 text overflow-hidden flex items-center py-3 px-4 gap-3 text-sm">
        <Lock className="size-4 relative text-sky-700" />
        <p className="flex-1 relative leading-5">
          Author Studio is for signed-in writers only. Log in to continue to
          your posts.
        </p>
      </div>
      <h1 className="relative pt-2 text-3xl tracking-normal leading-8 font-semibold">
        Log in
      </h1>
      <form className="self-stretch flex flex-col items-start gap-4" action={logFormInput}>
        <InputSection
          type="text"
          labelName="Email or username"
          name="identifier"
          options={{placeholder: "example@gmail.com"}}
        />
        <InputSection type="password" labelName="Password" name="password" />
        <button
          type="submit"
          className="self-stretch rounded-lg bg-khaki flex items-center justify-center py-2.5 px-5 box-border min-h-11 text-base"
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
