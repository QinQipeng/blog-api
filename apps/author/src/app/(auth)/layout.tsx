import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Author Login",
  description: "Author Studio Login Page",
};

const benefits = [
  {
    text: "Drafts stay private until you publish",
  },
  {
    text: "Edit or delete any of your posts",
  },
  {
    text: "Remove comments left under your posts",
  },
];

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full h-screen flex bg-surface justify-start items-start overflow-hidden font-sans">
      <div className="self-stretch p-12 bg-lime-100 flex flex-1 flex-col justify-between items-start overflow-hidden">
        <div
          data-site="Studio"
          className="flex justify-start items-baseline gap-2"
        >
          <div className="justify-start text-ink text-xl font-semibold leading-7">
            Blog API
          </div>
          <div className="justify-start text-lime-700 text-sm font-normal leading-5">
            Author Studio
          </div>
        </div>

        <div
          aria-labelledby="hero-title"
          className="w-full relative overflow-hidden ml-12 flex flex-col items-start gap-4 text-left text-4xl text-ink"
        >
          <h1
            id="hero-title"
            className="w-1/2 relative tracking-tight leading-11 font-semibold inline-block"
          >
            Write, edit and publish your posts.
          </h1>
          <div className="w-112 relative text-base leading-7 inline-block">
            Start every post as a draft that only you can see. Publish it when
            it's ready, and readers can comment.
          </div>
          <ul className="overflow-hidden flex flex-col items-start pt-2 gap-2 font-size text-base">
            {benefits.map((benefit) => (
              <li
                key={benefit.text}
                className="inline-flex items-center gap-2 relative flex-auto"
              >
                <Check size={16} className="text-lime-700"/>
                <span className="relative w-fit">{benefit.text}</span>
              </li>
            ))}
          </ul>

        </div>
        <a href="" target="_blank" rel="noopener noreferrer" className="relative text-base underline leading-6 text-sky-700">Just reading? Go to the Reader site</a>
      </div>

      <div className="h-full w-full relative overflow-hidden flex flex-1 flex-col items-center justify-center p-12 box-border text-left text-3xl text-gray-200 font-inter">
        {children}
      </div>
    </div>
  );
}
