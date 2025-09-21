"use client"

import Image from "next/image"

export function Logo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <Image 
      src="/assets/SupermomAI Logo_1754221894346.png" 
      alt="SuperMomAI Logo" 
      width={32}
      height={32}
      className={className}
    />
  );
}

export function LogoLarge({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <Image 
      src="/assets/SupermomAI Logo_1754221894346.png" 
      alt="SuperMomAI Logo" 
      width={64}
      height={64}
      className={className}
    />
  );
}
