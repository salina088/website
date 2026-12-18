"use client";

import React from "react";
import { usePathname } from "next/navigation";

interface RootShellProps {
  children: React.ReactNode;
  navbar?: React.ReactNode;
}

export default function RootShell({ children, navbar }: RootShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  return (
    <>
      {!isAdmin && navbar}
      <main
        className={
          isAdmin
            ? "w-full max-w-full flex-1 overflow-x-clip pt-0 mt-0"
            : "w-full max-w-full flex-1 overflow-x-clip pt-24"
        }
      >
        {children}
      </main>
    </>
  );
}