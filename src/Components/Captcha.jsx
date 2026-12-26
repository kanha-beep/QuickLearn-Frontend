import { useEffect, useRef, useState } from "react";

const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";
export const captchaRequired = import.meta.env.PROD || import.meta.env.VITE_CAPTCHA_ENABLED === "true";
let scriptPromise;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => { script.remove(); scriptPromise = undefined; reject(new Error("CAPTCHA unavailable")); };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export default function Captcha({ action, onToken, resetKey }) {
  const container = useRef(null);
  const callback = useRef(onToken);
  const [failed, setFailed] = useState(false);
  useEffect(() => { callback.current = onToken; }, [onToken]);
  useEffect(() => {
    if (!captchaRequired || !sitekey) return;
    let cancelled = false;
    let widget;
    callback.current("");
    setFailed(false);
    loadTurnstile().then(turnstile => {
      if (cancelled) return;
      widget = turnstile.render(container.current, {
        sitekey, action,
        callback: token => { setFailed(false); callback.current(token); },
        "expired-callback": () => callback.current(""),
        "error-callback": () => { callback.current(""); setFailed(true); },
      });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; if (widget !== undefined) window.turnstile?.remove(widget); };
  }, [action, resetKey]);
  if (!captchaRequired) return null;
  return <div className="my-3">
    <div ref={container} />
    {(!sitekey || failed) && <p role="alert">Verification is unavailable. Please reload and try again.</p>}
  </div>;
}
