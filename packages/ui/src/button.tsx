"use client"

import { useState } from "react";
import "@blog-api/styles";

export default function button({ handleClick } : { handleClick: () => Promise<{ success: boolean}> }) {
  const [ isConnected, setConnected ] = useState(false);

  return (
    <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
      <button className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc] md:w-[158px]" onClick={async() => {
        const body = await handleClick();
        if (body.success) setConnected(true)
      }}>Test Connection</button>
      { isConnected && <div className="flex flex-col items-center gap-6 text-center text-lime-200 ">
        Connection Test Successful!
      </div>}
    </div>

  )
}