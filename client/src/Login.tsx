import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Beaker,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  NotebookPen,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { apiLogin, apiRegister, type AuthUser } from "./api/api";
import { fieldClass } from "./components";
import { evaluatePassword, isStrongPassword } from "./passwordPolicy";

const highlights = [
  { icon: BookOpen, label: "Library", text: "Annotate the literature that grounds your work." },
  { icon: NotebookPen, label: "Notes", text: "Keep interpretations and questions close at hand." },
  { icon: Beaker, label: "Experiments", text: "Record methods, observations, and results." },
];

export default function Login({
  onAuthenticated,
  onBack,
}: {
  onAuthenticated: (user: AuthUser) => void;
  onBack?: () => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";
  const passwordRequirements = evaluatePassword(password);
  const metRequirements = passwordRequirements.filter((rule) => rule.met).length;
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError("");

    if (isRegister) {
      if (name.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }
      if (!isStrongPassword(password)) {
        setError("Please meet all password baseline requirements.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        const { user } = await apiRegister(name.trim(), email, password);
        onAuthenticated(user);
      } else {
        const { user } = await apiLogin(email, password);
        onAuthenticated(user);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRegister
            ? "Unable to create your account. Please try again."
            : "Unable to sign in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
  }

  function useDemoAccount() {
    setEmail("demo@margin.app");
    setPassword("margin123");
    setError("");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-8">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-[#0A0A0A]/[0.04] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 h-[34rem] w-[34rem] rounded-full bg-[#E5E5E5]/50 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2px] border border-[#E5E5E5] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:grid-cols-[1.05fr_.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0A0A0A] p-10 text-[#FFFFFF] lg:flex xl:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(255,255,255,.08),transparent_22rem)]" />
          <div className="relative">
            <div className="flex items-center gap-2.5">
              <img
                src="/favicon.png"
                alt=""
                className="h-9 w-9 rounded-[2px] object-cover"
                draggable={false}
              />
              <span className="font-editorial text-[20px] tracking-[0.18em] text-[#FFFFFF]">MARGIN</span>
            </div>
            <p className="mt-16 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFFFFF]/50">
              Research workspace
            </p>
            <h1 className="mt-4 max-w-sm font-editorial text-[36px] font-extrabold uppercase leading-[0.94] tracking-[-0.045em] text-[#FFFFFF] xl:text-[42px]">
              A quiet place for the work that matters.
            </h1>
            <p className="mt-4 max-w-sm text-[14px] leading-6 text-[#FFFFFF]/60">
              Sign in or create your account to keep literature, notes, projects, and experiments
              together in one considered space.
            </p>
          </div>

          <div className="relative mt-12 space-y-5">
            {highlights.map(({ icon: Icon, label, text }) => (
              <div key={label} className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[#FFFFFF]/15 bg-[#FFFFFF]/5 text-[#FFFFFF]/60">
                  <Icon size={16} />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-[#FFFFFF]">{label}</p>
                  <p className="mt-0.5 text-[12px] leading-5 text-[#FFFFFF]/55">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative mt-12 flex items-center gap-2 border-t border-[#FFFFFF]/15 pt-5 text-[11px] text-[#FFFFFF]/50">
            <ShieldCheck size={14} className="text-[#FFFFFF]/50" />
            Accounts are verified against the MARGIN database.
          </div>
        </section>

        <section className="bg-[#FFFFFF] p-6 sm:p-10 xl:p-12">
          <div className="mb-10 flex items-center gap-2.5 lg:hidden">
            <img
              src="/favicon.png"
              alt=""
              className="h-8 w-8 rounded-[2px] object-cover"
              draggable={false}
            />
            <span className="font-editorial text-[19px] tracking-[0.18em] text-[#0A0A0A]">MARGIN</span>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-8 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B6B6B] transition hover:text-[#0A0A0A]"
            >
              <ArrowLeft size={13} />
              Back to overview
            </button>
          )}

          <div className="mb-6 flex items-center gap-2.5">
            <span className="meta-label text-[8px] text-[#0A0A0A]">§ 00</span>
            <span className="h-px w-6 bg-[#0A0A0A]/50" />
            <span className="meta-label text-[8px] text-[#6B6B6B]">ACCESS DESK</span>
          </div>

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6B6B6B]">
            {isRegister ? "Begin your workspace" : "Welcome back"}
          </p>
          <h2 className="mt-2 font-editorial text-[30px] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#0A0A0A]">
            {isRegister ? "Create account" : "Sign in"}
          </h2>
          <p className="mt-3 text-[13px] leading-6 text-[#6B6B6B]">
            {isRegister
              ? "Create a private workspace for your literature, notes, and research."
              : "Enter your workspace credentials to continue."}
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.02em] text-[#6B6B6B]">
                  Full name
                </span>
                <div className="relative">
                  <User
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
                  />
                  <input
                    className={`${fieldClass} pl-10`}
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.02em] text-[#6B6B6B]">
                Email address
              </span>
              <div className="relative">
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
                />
                <input
                  className={`${fieldClass} pl-10`}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.02em] text-[#6B6B6B]">
                Password
              </span>
              <div className="relative">
                <LockKeyhole
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
                />
                <input
                  className={`${fieldClass} pl-10 pr-11`}
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#6B6B6B] transition hover:bg-[#F4F4F4] hover:text-[#0A0A0A]"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {isRegister && (
              <div className="rounded-[3px] border border-[#E5E5E5] bg-[#FFFFFF] p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold text-[#6B6B6B]">
                    Password baseline
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      metRequirements === passwordRequirements.length
                        ? "text-[#0A0A0A]"
                        : "text-[#6B6B6B]"
                    }`}
                  >
                    {metRequirements === passwordRequirements.length
                      ? "READY"
                      : `${metRequirements}/${passwordRequirements.length}`}
                  </span>
                </div>
                <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                  {passwordRequirements.map((rule) => (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-1.5 text-[10px] leading-4 ${
                        rule.met ? "text-[#0A0A0A]" : "text-[#6B6B6B]"
                      }`}
                    >
                      <span
                        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                          rule.met
                            ? "border-[#0A0A0A] bg-[#F4F4F4]"
                            : "border-[#E5E5E5] bg-[#FFFFFF]"
                        }`}
                      >
                        {rule.met ? (
                          <Check size={9} strokeWidth={3} />
                        ) : (
                          <span className="h-1 w-1 rounded-full bg-[#BDBDBD]" />
                        )}
                      </span>
                      {rule.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isRegister && (
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.02em] text-[#6B6B6B]">
                  Confirm password
                </span>
                <div className="relative">
                  <LockKeyhole
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
                  />
                  <input
                    className={`${fieldClass} pl-10`}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    aria-invalid={confirmPassword.length > 0 && !passwordsMatch}
                    required
                  />
                </div>
                {confirmPassword.length > 0 && (
                  <span
                    className={`mt-1.5 flex items-center gap-1.5 text-[10px] font-medium ${
                      passwordsMatch ? "text-[#0A0A0A]" : "text-[#B42318]"
                    }`}
                    aria-live="polite"
                  >
                    {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                    {passwordsMatch ? "Passwords match" : "Passwords do not match"}
                  </span>
                )}
              </label>
            )}

            {error && (
              <div
                className="rounded-[3px] border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-[12px] leading-5 text-[#B42318]"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              className="button-primary w-full py-3 text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? isRegister
                  ? "Creating account…"
                  : "Signing in…"
                : isRegister
                  ? "Create account"
                  : "Sign in"}
              {!submitting && <ArrowRight size={15} />}
            </button>
          </form>

          <p className="mt-5 text-center text-[12px] text-[#6B6B6B]">
            {isRegister ? "Already have a workspace?" : "New to MARGIN?"}{" "}
            <button
              type="button"
              className="font-semibold text-[#0A0A0A] transition hover:text-[#2A2A2A]"
              onClick={() => switchMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Sign in" : "Create an account"}
            </button>
          </p>

          {!isRegister && (
            <div className="mt-7 rounded-[3px] border border-[#E5E5E5] bg-[#F4F4F4] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#6B6B6B]">Demo workspace account</p>
                  <p className="mt-1 text-[11px] leading-5 text-[#6B6B6B]">
                    demo@margin.app · margin123
                  </p>
                </div>
                <button
                  type="button"
                  className="shrink-0 text-[11px] font-semibold text-[#0A0A0A] hover:text-[#2A2A2A]"
                  onClick={useDemoAccount}
                >
                  Use account
                </button>
              </div>
            </div>
          )}

          <p className="mt-8 text-[11px] leading-5 text-[#6B6B6B]">
            {isRegister
              ? "Your account is stored securely in the MARGIN database. You can sign in from any browser."
              : "MARGIN keeps your research in one private workspace. Contact your workspace owner if you need an account."}
          </p>
        </section>
      </div>
    </div>
  );
}
