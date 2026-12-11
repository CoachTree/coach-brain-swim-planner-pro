import React from "react";
import { Link } from "react-router-dom";
import { Waves, ArrowLeft } from "lucide-react";

export default function SharedSession() {
  return (
    <div className="min-h-screen bg-white" data-testid="shared-session-page">
      <header className="border-b border-[#CBD5E1] bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" data-testid="back-link">
            <div className="h-10 w-10 bg-[#003366] flex items-center justify-center rounded-sm">
              <Waves className="h-5 w-5 text-[#00E5FF]" strokeWidth={2.5} />
            </div>
            <div>
              <div className="label-eyebrow">Coach Brain · Swim</div>
              <h1 className="font-display text-xl font-black tracking-tight text-[#0F172A] leading-none mt-1">
                Shared session
              </h1>
            </div>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#003366]"
          >
            <ArrowLeft className="h-4 w-4" /> Build a new one
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto w-full px-4 sm:px-6 py-10">
        <div
          className="border border-[#CBD5E1] bg-[#F8FAFC] p-5 rounded-sm"
          data-testid="shared-unavailable"
        >
          <h2 className="font-display font-bold text-lg mb-1">Shared links are temporarily unavailable</h2>
          <p className="text-sm">You can still build and copy sessions in Session Builder.</p>
        </div>
      </main>

      <footer className="border-t border-[#CBD5E1] mt-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 label-eyebrow">
          Coach Brain Swim Planner Pro · shared session
        </div>
      </footer>
    </div>
  );
}
