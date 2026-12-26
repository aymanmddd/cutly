import { Loader2, Lock, LogIn, Mail } from "lucide-react";
import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { CodeField, MfaScreen, useAppInfo, useCooldown } from "@/components/auth/MfaParts";
import { getAppParams } from "@/lib/app-params";
import { loginWithMfa } from "@/lib/authMfa";
import { safeReturnTo } from "@/lib/authReturnTo";

// The server holds each new code to an address for a minute, doubling per send, up to the code's 10 minutes.
const FIRST_RESEND_SECONDS = 60;
const INVALID_CODE = "Ese código no ha funcionado. Revísalo o pide uno nuevo.";
const TOO_MANY_ATTEMPTS = "Demasiados intentos. Espera un minuto y vuelve a probar.";
const CODE_REFUSED = "Este correo no puede entrar con código. Usa el acceso único si tu organización lo tiene, o pregunta a quien gestiona la app.";

function codeFailure(err, fallback) {
  if (err.status === 429) return TOO_MANY_ATTEMPTS;
  if (err.status === 403) return CODE_REFUSED;
  return fallback;
}

function formatWait(seconds) {
  return seconds >= 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : `${seconds}s`;
}

// Sign-in with a one-time email code, and the access request a private app asks for: no SDK method covers them.
async function post(path, body) {
  const { appId } = getAppParams();
  if (!/^[a-f0-9]{24}$/i.test(appId)) throw new Error("Invalid app ID");
  const response = await fetch(`/api/apps/${appId}/${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error?.message || result.detail || "Algo ha ido mal. Vuelve a intentarlo.");
    error.status = response.status;
    throw error;
  }
  return result;
}

// The /login page. ?returnTo= (or the platform's ?from_url=) is where the visitor
// goes after signing in — the login gate and the MCP consent page send people here with it.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);
  const [step, setStep] = useState("form");
  const [codeResent, setCodeResent] = useState(false);
  // With email codes on, the page asks for an email and sends a code; the password form is a fallback.
  const [usePassword, setUsePassword] = useState(false);
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useCooldown();
  const sendsTo = useRef({});
  // Kept once the code is spent, so a failed access request retries only the request.
  const [confirmationToken, setConfirmationToken] = useState(null);
  const appInfo = useAppInfo();
  const authConfig = appInfo?.auth_config;
  // Offered when the app has email-code sign-in on, or when its settings failed to load: the server
  // refuses a method the app turned off, and a page with no way to ask for a code would strand its users.
  const emailCodeEnabled = authConfig ? authConfig.enable_email_code_login : true;
  // With passwords off, the code flow is the only sign-up: no password links.
  const passwordEnabled = authConfig ? authConfig.enable_username_password : true;

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await loginWithMfa(email, password);
      if (result.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      // A hard redirect: the app re-initializes with the new session.
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Correo o contraseña incorrectos");
      setBusy(false);
    }
  }

  async function sendCode(e) {
    e?.preventDefault();
    if (!email) {
      setError("Escribe tu correo para recibir un código");
      return;
    }
    setError("");
    setCodeResent(false);
    setSending(true);
    try {
      await post("auth/email-codes", { email });
      setConfirmationToken(null);
      setCode("");
      setCodeResent(step === "code");
      setStep("code");
      const sends = sendsTo.current[email] || 0;
      sendsTo.current[email] = sends + 1;
      setCooldown(Math.min(FIRST_RESEND_SECONDS * 2 ** sends, 600));
    } catch (err) {
      setError(err.status === 400 ? "No podemos enviar un código a esa dirección. Revísala y vuelve a probar." : codeFailure(err, "No hemos podido enviar el código. Vuelve a intentarlo."));
    } finally {
      setSending(false);
    }
  }

  async function verifyCode(value = code) {
    if (busy || value.length < 6) return;
    setError("");
    setCodeResent(false);
    setBusy(true);
    let token = confirmationToken;
    try {
      if (!token) {
        const result = await post("auth/email-codes/verifications", { email, code: value });
        if (result.mfa_required) {
          setMfaChallenge(result);
          return;
        }
        if (!result.pending_approval) {
          base44.auth.setToken(result.access_token);
          window.location.href = returnTo;
          return;
        }
        token = result.confirmation_token;
        setConfirmationToken(token);
      }
      await post("access-requests", { confirmation_token: token });
      setStep("access_requested");
      setBusy(false);
    } catch (err) {
      if (token) setError("Algo ha ido mal. Vuelve a intentarlo.");
      else setError(err.status === 400 ? INVALID_CODE : codeFailure(err, "Algo ha ido mal. Vuelve a intentarlo."));
      setBusy(false);
    }
  }

  function backToLogin() {
    setError("");
    setCodeResent(false);
    setStep("form");
  }

  // Until the settings arrive, no form: the wrong one would flash first.
  if (!appInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" aria-label="Cargando" />
      </div>
    );
  }

  // The second sign-in step (authenticator app or text message) replaces the whole page.
  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  if (step === "access_requested") {
    return (
      <AuthLayout icon={Mail} title="Acceso solicitado" subtitle={<>Te avisaremos por correo a <bdi className="break-words">{email}</bdi> cuando quien gestiona la app lo apruebe.</>}>
        <button type="button" onClick={backToLogin} className="block w-full text-center text-sm font-medium text-primary hover:underline">
          Volver a entrar
        </button>
      </AuthLayout>
    );
  }

  if (step === "code") {
    return (
      <AuthLayout icon={Mail} title="Mira tu correo" subtitle={<>Te hemos enviado un código de 6 dígitos a <bdi className="break-words">{email}</bdi>.</>}>
        <AuthError>{error}</AuthError>
        <div className="space-y-4 session-record-block">
          <CodeField id="login-code" value={code} onChange={setCode} onComplete={verifyCode} />
          <Button className="h-12 w-full font-medium" disabled={busy || code.length < 6} onClick={() => verifyCode()}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {busy ? "Entrando..." : "Entrar"}
          </Button>
          <div className="space-y-1 text-center text-sm text-muted-foreground">
            <p>
              ¿No te llega el código?{" "}
              {cooldown > 0 ? (
                <span>Pedir otro código en {formatWait(cooldown)}</span>
              ) : (
                <button type="button" disabled={sending} onClick={sendCode} className="font-semibold text-foreground hover:underline disabled:opacity-50">
                  Pedir otro código
                </button>
              )}
            </p>
            <p role="status">{codeResent && "Te hemos enviado otro código. Puede tardar un minuto en llegar."}</p>
          </div>
          <button type="button" onClick={backToLogin} className="block w-full text-center text-sm font-medium text-primary hover:underline">
            Usar otro correo
          </button>
          {passwordEnabled && (
            <button type="button" onClick={() => { backToLogin(); setUsePassword(true); }} className="block w-full text-center text-sm font-medium text-primary hover:underline">
              Entrar con contraseña
            </button>
          )}
        </div>
      </AuthLayout>
    );
  }

  if (emailCodeEnabled && !usePassword) {
    return (
      <AuthLayout icon={LogIn} title="Bienvenido" subtitle="Entra o crea tu cuenta">
        {authConfig?.enable_google_login && (
          <>
            <GoogleButton returnTo={returnTo} onError={setError} />
            <OrDivider />
          </>
        )}
        <AuthError>{error}</AuthError>
        <form onSubmit={sendCode} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-email">Tu correo</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="login-email" type="email" autoComplete="username email" autoFocus placeholder="tu@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
            </div>
          </div>
          <SubmitButton busy={sending} busyLabel="Enviando...">
            Continuar
          </SubmitButton>
          <p className="text-center text-sm text-muted-foreground">
            Te enviamos un código de 6 dígitos para entrar o crear tu cuenta. Sin contraseña.
          </p>
          {passwordEnabled && (
            <button type="button" onClick={() => { setError(""); setUsePassword(true); }} className="block w-full text-center text-sm font-medium text-primary hover:underline">
              Entrar con contraseña
            </button>
          )}
        </form>
        {passwordEnabled && (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            ¿No tienes cuenta?{" "}
            <AuthLink to="/register" returnTo={returnTo}>
              Crea una
            </AuthLink>
          </p>
        )}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={LogIn} title="Hola otra vez" subtitle="Entra en tu cuenta">
      <GoogleButton returnTo={returnTo} onError={setError} />
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Tu correo</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-email" type="email" autoComplete="email" autoFocus placeholder="tu@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Contraseña</Label>
            <AuthLink to="/forgot-password" returnTo={returnTo} className="text-xs text-primary hover:underline">
              ¿Olvidaste la contraseña?
            </AuthLink>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Entrando...">
          Entrar
        </SubmitButton>
        {emailCodeEnabled && (
          <button type="button" onClick={() => { setError(""); setUsePassword(false); }} className="block w-full text-center text-sm font-medium text-primary hover:underline">
            Prefiero un código por correo
          </button>
        )}
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          Crea una
        </AuthLink>
      </p>
    </AuthLayout>
  );
}