import React from "react";
import type { Metadata } from "next";
import CandidateAuthCard from "@/components/candidate/CandidateAuthCard";

export const metadata: Metadata = {
  title: "Candidate Portal Sign In | Shaper Talent",
  description: "Sign in to access your verified candidate Portal.",
};

export default function CandidateLoginPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col justify-center items-center p-4 sm:p-6 md:p-8">
      <CandidateAuthCard />
    </div>
  );
}
