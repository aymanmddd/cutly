// The app's password rules, from login-info's password_policy (null when none apply). They mirror the
// server's checks so the form can say what is missing; the server checks again on every password set.
export function passwordRules(policy, password) {
  if (!policy) return [];
  const chars = [...password];
  const rules = [{ code: "min_length", label: `Al menos ${policy.min_length} caracteres`, met: chars.length >= policy.min_length }];
  // Long limits rarely matter, so this one shows only once it is crossed.
  if (chars.length > policy.max_length) rules.push({ code: "max_length", label: `Como mucho ${policy.max_length} caracteres`, met: false, exceeded: true });
  if (policy.require_uppercase) rules.push({ code: "uppercase", label: "Una mayúscula", met: /\p{Uppercase}/u.test(password) });
  if (policy.require_lowercase) rules.push({ code: "lowercase", label: "Una minúscula", met: /\p{Lowercase}/u.test(password) });
  if (policy.require_digit) rules.push({ code: "digit", label: "Un número (0-9)", met: /[0-9]/.test(password) });
  if (policy.require_symbol) rules.push({ code: "symbol", label: "Un símbolo, como ! o #", met: /[^\p{L}\p{N}\s]/u.test(password) });
  return rules;
}

export const UNMET_POLICY_MESSAGE = "Tu contraseña no cumple lo que se pide abajo.";

// The checklist shows what is missing; when it has nothing to show, the server's readable message does.
export function passwordErrorMessage(err, rules, fallback) {
  if (err?.code === "password_policy_violation" && rules.some((rule) => !rule.met)) return UNMET_POLICY_MESSAGE;
  return err?.message || fallback;
}