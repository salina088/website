"use client";

import React from "react";
import { usePathname } from "next/navigation";

interface RootShellProps {
  children: React.ReactNode;
  navbar?: React.ReactNode;
}

export default function RootShell({ children, navbar }: RootShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  return (
    <>
      {!isAdminRoute && navbar}
      <main
        className={
          isAdminRoute
            ? "w-full max-w-full flex-1 overflow-x-clip p-0 m-0"
            : "w-full max-w-full flex-1 overflow-x-clip pt-20"
        }
      >
        {children}
      </main>
    </>
  );
}