import { useEffect, useState } from "react";
import { LogIn, LogOut, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";

function ActivationCheck({ access }) {
  const [result, setResult] = useState("idle");
  const busy = access.loading || result === "checking";

  const check = async () => {
    if (busy) return;
    setResult("checking");
    try {
      await access.refresh();
      setResult("checked");
    } catch {
      setResult("failed");
    }
  };

  return (
    <div className="mt-3">
      <button
        type="button"
        disabled={busy}
        onClick={check}
        className="min-h-11 w-full bg-[#003366] px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
      >
        {busy ? "Checking…" : "Check Pro access"}
      </button>
      <p role="status" className="mt-2 text-xs leading-relaxed text-[#475569]">
        {busy ? "Checking your account…"
          : access.error || result === "failed" ? "Couldn’t check access. Please try again."
          : result === "checked" ? "Pro isn’t active on this account yet. You can keep using the free tools."
          : ""}
      </p>
    </div>
  );
}

function SignInForm({ sendMagicLink }) {
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState("idle");
  const sending = phase === "sending";

  const sendLink = async (event) => {
    event.preventDefault();
    if (!email.trim() || sending) return;
    setPhase("sending");
    try {
      await sendMagicLink(email.trim());
      setPhase("sent");
    } catch (error) {
      setPhase(error?.status === 429 ? "limited" : "failed");
    }
  };

  return (
    <form onSubmit={sendLink}>
      <div className="label-eyebrow">Sign in or create account</div>
      <p className="mt-2 text-xs leading-relaxed text-[#475569]">Enter your email and open the secure link we send you.</p>
      <p className="mt-2 text-xs leading-relaxed text-[#475569]"><strong>Already bought Pro?</strong> The Gumroad PDF is your start guide. Use the email from your receipt here. Pro is activated after receipt verification, usually within 24 hours.</p>
      <label className="sr-only" htmlFor="account-email">Email address</label>
      <input
        id="account-email"
        type="email"
        required
        autoComplete="email"
        disabled={sending}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setPhase("idle");
        }}
        placeholder="coach@example.com"
        className="mt-3 h-10 w-full border border-[#CBD5E1] px-3 text-sm outline-none focus:border-[#003366]"
      />
      <div className="mt-3 text-xs leading-relaxed text-[#475569]" role="status">
        {phase === "sent" && "Check your inbox for the newest sign-in link. Allow a few minutes and check spam or junk before requesting another."}
        {phase === "limited" && "Too many requests. Check your inbox and spam first. Wait before trying again."}
        {phase === "failed" && "We couldn’t confirm the request. Check your connection and email address, then try again."}
      </div>
      <button disabled={sending} className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 bg-[#003366] px-3 text-xs font-bold text-white hover:bg-[#002244] disabled:opacity-60">
        <Mail className="h-3.5 w-3.5" /> {sending ? "Sending…" : phase === "sent" ? "Request another link" : "Email me a sign-in link"}
      </button>
    </form>
  );
}

export default function AccountPanel({ access, openSignal = 0 }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (openSignal > 0) setOpen(true);
  }, [openSignal]);

  const handleSignOut = async () => {
    try {
      await access.signOut();
      toast.success("Signed out");
      setOpen(false);
    } catch (error) {
      toast.error(error.message || "Could not sign out.");
    }
  };

  if (!access.configured) {
    return <span className="hidden sm:inline text-xs font-bold text-[#64748B]">Account setup pending</span>;
  }

  const planLabel = !access.user ? "Sign in" : access.isPro ? "Coach Brain Pro" : "Free plan";
  return (
    <div className="shrink-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 border border-[#003366] px-3 py-2 text-xs font-bold text-[#003366] hover:bg-[#003366] hover:text-white"
      >
        {access.user ? <UserRound className="h-3.5 w-3.5" /> : <LogIn className="h-3.5 w-3.5" />}
        {access.loading ? "Checking…" : planLabel}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mx-auto w-[calc(100%_-_2rem)] max-w-sm max-h-[65dvh] overflow-y-auto border border-[#CBD5E1] bg-white p-4 text-left shadow-xl">
          {access.user ? (
            <>
              <div className="label-eyebrow">Signed in</div>
              <p className="mt-2 break-all text-sm font-bold text-[#0F172A]">{access.user.email}</p>
              <p role={access.isPro ? "status" : undefined} className="mt-2 text-xs leading-relaxed text-[#475569]">
                {access.isPro
                  ? "Your Pro access is active on this account."
                  : "Already paid? Check that this email matches your Gumroad receipt. Allow up to 24 hours in most cases for receipt verification. If you used another email or are still waiting, reply to your receipt instead of buying again."}
              </p>
              {!access.isPro && <ActivationCheck key={access.user.id} access={access} />}
              <button type="button" disabled={access.loading} onClick={handleSignOut} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#003366] hover:underline">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </>
          ) : (
            <SignInForm sendMagicLink={access.sendMagicLink} />
          )}
        </div>
      )}
    </div>
  );
}
