import Link from "next/link";
import { InputSection, logFormInput } from "../login/page";
import "../../globals.css"

import { type ReactNode } from "react";

function InputGroup({ children }: { children: ReactNode }) {
  return (
    <div className="w-full relative flex items-center gap-4 text-left text-sm text-dimgray">
      {children}
    </div>
  );
}

function ToggleInput({
  labelName,
  name,
  options,
}: {
  labelName: string;
  name: string;
  options: Array<{ val: string; text: string }>;
}) {
  return (
    <div className="self-stretch flex flex-1 flex-col items-start gap-2 text-ink text-left text-base">
      <label
        htmlFor={name}
        className="self-stretch relative leading-5 font-medium"
      >
        {labelName}
      </label>
      <select
        name={name}
        id={name}
        className="self-stretch h-11 rounded-lg bg-gray-100 border-dimgray border-solid border box-border overflow-hidden shrink-0 flex items-center py-0 px-2 text-base leading-6"
      >
        {options.map(({ val, text }) => (
          <option key={val} value={val}>{text}</option>
        ))}
      </select>
    </div>
  );
}

export default function Register() {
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
        action={logFormInput}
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
