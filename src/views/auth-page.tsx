import { Button } from "@/components/ui/button";
import { img } from "@/config";
import { useState } from 'react';
import type { SubmitEvent, ReactNode } from 'react';
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/lib/format";
import { Link, useLocation, useSearch } from "@/lib/router-compat";

type Mode = "sign-in" | "sign-up" | "forgot" | "reset" | "migrate";

const ALLOWED_NEXT = new Set(["/admin", "/admin/orders", "/admin/reviews", "/account"]);

function nextTarget(search: string): string {
  const next = new URLSearchParams(search).get("next");
  return next !== null && ALLOWED_NEXT.has(next) ? next : "/admin";
}

const COPY = {
  en: {
    email: "Email address", password: "Password", newPassword: "New password",
    signIn: "Sign in", signUp: "Create account", sendReset: "Send reset link", savePassword: "Save new password",
    or: "or", google: "Continue with Google", lovable: "Continue with Lovable",
    haveAccount: "Already have an account?", needAccount: "New administrator?", forgot: "Forgot password?",
    back: "Back to sign-in", checkEmail: "Check your inbox to verify your email, then sign in.",
    resetSent: "If this email has an account, a reset link is on its way.", resetDone: "Password updated. You are signed in.",
    migrated: "Moved from the previous site? Create your account again with the same email, verify it, then choose a new password.",
    notAdmin: "This account does not have administrator access.", failed: "Sign-in failed. Check your details and try again.",
    resetTitle: "Choose a new password", forgotTitle: "Reset your password", migrateTitle: "Restore your Celestia account", verifyEmail: "Verify email", migrateLink: "Used the previous site?", verifySent: "Check your email. After verifying it, choose your new password.",
  },
  ar: {
    email: "البريد الإلكتروني", password: "كلمة المرور", newPassword: "كلمة مرور جديدة",
    signIn: "تسجيل الدخول", signUp: "إنشاء حساب", sendReset: "إرسال رابط إعادة التعيين", savePassword: "حفظ كلمة المرور",
    or: "أو", google: "المتابعة باستخدام Google", lovable: "المتابعة باستخدام Lovable",
    haveAccount: "لديك حساب بالفعل؟", needAccount: "مسؤول جديد؟", forgot: "نسيت كلمة المرور؟",
    back: "العودة إلى تسجيل الدخول", checkEmail: "تحقق من بريدك لتأكيد العنوان، ثم سجّل الدخول.",
    resetSent: "إذا كان لهذا البريد حساب، فسيصلك رابط إعادة التعيين.", resetDone: "تم تحديث كلمة المرور وتسجيل دخولك.",
    migrated: "انتقلت من الموقع السابق؟ أنشئ حسابك من جديد بنفس البريد، ثم أكّده واختر كلمة مرور جديدة.",
    notAdmin: "هذا الحساب لا يملك صلاحية المسؤول.", failed: "تعذّر تسجيل الدخول. تحقق من البيانات وحاول مجددًا.",
    resetTitle: "اختر كلمة مرور جديدة", forgotTitle: "إعادة تعيين كلمة المرور", migrateTitle: "استعادة حساب سيليستيا", verifyEmail: "تأكيد البريد", migrateLink: "استخدمت الموقع السابق؟", verifySent: "تحقق من بريدك. بعد تأكيده، اختر كلمة مرور جديدة.",
  },
} as const;

const GoogleLogo = (): ReactNode => (
  <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

export default function AuthPage({ mode }: { mode: Mode }): ReactNode {
  const { t, lang } = useI18n();
  const c = COPY[lang];
  const search = useSearch();
  const [, navigate] = useLocation();
  const next = nextTarget(search);
  const notAdmin = new URLSearchParams(search).get("not_admin") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notAdmin ? c.notAdmin : "");
  const [info, setInfo] = useState("");
  const title = mode === "sign-up" ? t.auth.signUpTitle : mode === "forgot" ? c.forgotTitle : mode === "reset" ? c.resetTitle : mode === "migrate" ? c.migrateTitle : t.auth.signInTitle;
  usePageMeta(title, t.auth.signInSubtitle, t.meta.suffix);
  const query = `?next=${encodeURIComponent(next)}`;

  const submit = async (event: SubmitEvent): Promise<void> => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    try {
      if (mode === "sign-in") {
        const { error: e } = await supabase.auth.signInWithPassword({ email, password });
        if (e !== null) {
          setError(c.failed);
          return;
        }
        navigate(next);
      } else if (mode === "sign-up") {
        const { data, error: e } = await supabase.auth.signUp({
          email, password, options: { emailRedirectTo: `${window.location.origin}${next}` },
        });
        if (e !== null) {
          setError(e.message);
          return;
        }
        if (data.session !== null) {
          navigate(next);
          return;
        }
        setInfo(c.checkEmail);
      } else if (mode === "migrate") {
        const { error: verificationError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/reset-password` } });
        if (verificationError !== null) { setError(c.failed); return; }
        setInfo(c.verifySent);
      } else if (mode === "forgot") {
        await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        setInfo(c.resetSent);
      } else {
        const { error: e } = await supabase.auth.updateUser({ password });
        if (e !== null) {
          setError(e.message);
          return;
        }
        setInfo(c.resetDone);
        navigate("/admin");
      }
    } finally {
      setBusy(false);
    }
  };

  const social = async (provider: "google" | "lovable"): Promise<void> => {
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) {
      setError(c.failed);
      return;
    }
    if ((result.redirected ?? false)) {
      return;
    }
    navigate(next);
  };

  const input = "w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-hidden focus:ring-2 focus:ring-ring";
  const providerBtn = "inline-flex w-full items-center justify-center gap-2.5 rounded-full border px-3 py-3 text-sm font-semibold transition";

  return (
    <div className="flex min-h-[65dvh] items-center justify-center px-4 py-10">
      <section className="soft-card w-[440px] max-w-full rounded-3xl p-7 sm:p-9">
        <img src={img("celestia-logo.png")} alt="" className="mx-auto h-14 w-auto" />
        <h1 className="mt-4 text-center text-3xl text-[hsl(var(--wine))]">{title}</h1>
        {mode !== "reset" && <p className="mt-2 text-center text-sm text-muted-foreground">{t.auth.signInSubtitle}</p>}
        {mode === "sign-up" && <p className="mt-3 rounded-2xl bg-secondary px-4 py-3 text-xs text-[hsl(var(--wine))]">{c.migrated}</p>}

        {(mode === "sign-in" || mode === "sign-up") && (
          <>
            <div className="mt-6 grid gap-3">
              <Button type="button" onClick={() => void social("google")} variant="google" className={providerBtn}>
                <GoogleLogo />{c.google}
              </Button>
              <Button type="button" onClick={() => void social("lovable")} variant="outline" className={`${providerBtn} btn-outline`}>
                <LovableMark className="h-[18px] w-[18px]" />{c.lovable}
              </Button>
            </div>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{c.or}<span className="h-px flex-1 bg-border" /></div>
          </>
        )}

        <form onSubmit={(event) => void submit(event)} className={`grid gap-4 ${mode === "forgot" || mode === "reset" || mode === "migrate" ? "mt-6" : ""}`}>
          {mode !== "reset" && (
            <label className="grid gap-1.5 text-sm font-semibold text-[hsl(var(--wine))]">{c.email}
              <input type="email" required autoComplete="email" value={email} onChange={(e) =>{  setEmail(e.target.value); }} className={input} />
            </label>
          )}
          {mode !== "forgot" && mode !== "migrate" && (
            <label className="grid gap-1.5 text-sm font-semibold text-[hsl(var(--wine))]">{mode === "reset" ? c.newPassword : c.password}
              <input type="password" required minLength={8} autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                value={password} onChange={(e) =>{  setPassword(e.target.value); }} className={input} />
            </label>
          )}
          {error !== "" && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {info !== "" && <p role="status" className="text-sm text-[hsl(var(--wine))]">{info}</p>}
          <Button type="submit" disabled={busy} variant="store" className=" rounded-full px-6 py-3 font-bold disabled:opacity-60">
            {mode === "sign-in" ? c.signIn : mode === "sign-up" ? c.signUp : mode === "forgot" ? c.sendReset : mode === "migrate" ? c.verifyEmail : c.savePassword}
          </Button>
        </form>

        <div className="mt-5 grid gap-2 text-center text-sm text-muted-foreground">
          {mode === "sign-in" && (
            <>
              <Link href="/recover-account" className="text-[hsl(var(--wine))] underline">{c.migrateLink}</Link>
              <Link href="/forgot-password" className="text-[hsl(var(--wine))] underline">{c.forgot}</Link>
              <span>{c.needAccount} <Link href={`/sign-up${query}`} className="font-semibold text-[hsl(var(--wine))] underline">{t.auth.register}</Link></span>
            </>
          )}
          {mode === "sign-up" && (
            <span>{c.haveAccount} <Link href={`/sign-in${query}`} className="font-semibold text-[hsl(var(--wine))] underline">{t.auth.login}</Link></span>
          )}
          {(mode === "forgot" || mode === "reset" || mode === "migrate") && <Link href="/sign-in" className="text-[hsl(var(--wine))] underline">{c.back}</Link>}
        </div>
      </section>
    </div>
  );
}
