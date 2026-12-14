"use client"
import { type ReactNode, ReactElement } from "react";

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

export function ToggleInput({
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

export function InputGroup({ children }: { children: ReactNode }) {
  return (
    <div className="w-full relative flex items-center gap-4 text-left text-sm text-dimgray">
      {children}
    </div>
  );
};

export function Button({isPending, descrpt}: {isPending: boolean, descrpt: string}) {
  return <button
    type="submit"
    disabled={isPending}
    className="self-stretch rounded-lg bg-khaki flex items-center justify-center py-2.5 px-5 box-border min-h-11 text-base disabled:opacity-80"
  >
    <span className="relative leading-6 font-medium">
      {descrpt}
    </span>
  </button>
}