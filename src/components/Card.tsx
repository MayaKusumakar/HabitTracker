import React from "react";

type CardProps = {
  children: React.ReactNode;
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`space-y-4 rounded-2xl bg-white p-6 shadow-sm border border-zinc-200 ${className}`}
    >
      {children}
    </div>
  );
}
