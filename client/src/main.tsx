import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import "./index.css";
import "./overrides.css";
import "./desktop-1440.css";
import App from "./App.tsx";
import AdminPanel from "./AdminPanel.tsx";
import { AuthPage, CheckoutPage } from "./AccountPages.tsx";
import "./pages-1440.css";
import "./card-corners.css";
import "./responsive-pages.css";
import "./responsive-home.css";
import "./responsive-tables.css";

const isAdmin = window.location.pathname.startsWith("/admin");
const isAuth = window.location.pathname === "/login" || window.location.pathname === "/register";
const isCheckout = window.location.pathname === "/checkout";

const PasswordVisibility = () => {
  useEffect(() => {
    const enhance = () => {
      document.querySelectorAll<HTMLInputElement>('input[type="password"], input[data-password-toggle]').forEach((input) => {
        input.removeAttribute("minlength");
        input.removeAttribute("maxlength");
      });
      document.querySelectorAll<HTMLInputElement>('input[data-password-toggle]').forEach((input) => {
        if (input.dataset.passwordVisible === "true" && input.type !== "text") input.type = "text";
      });
      document.querySelectorAll<HTMLInputElement>('input[type="password"]:not([data-password-toggle])').forEach((input) => {
      input.dataset.passwordToggle = "true";
      input.dataset.passwordVisible = "false";
      const host = input.parentElement;
      if (!host) return;
      host.classList.add("password-field-host");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "password-eye-toggle";
      button.setAttribute("aria-label", document.body.classList.contains("admin-fa") || localStorage.getItem("madar-language") === "fa" ? "نمایش رمز عبور" : "Show password");
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>';
      button.style.top = `${input.offsetTop + input.offsetHeight / 2}px`;
      button.addEventListener("click", () => {
        const nextVisible = input.dataset.passwordVisible !== "true";
        input.dataset.passwordVisible = String(nextVisible);
        input.type = nextVisible ? "text" : "password";
        button.classList.toggle("is-visible", nextVisible);
        button.setAttribute("aria-pressed", String(nextVisible));
        button.setAttribute("aria-label", document.body.classList.contains("admin-fa") || localStorage.getItem("madar-language") === "fa" ? (nextVisible ? "مخفی کردن رمز عبور" : "نمایش رمز عبور") : (nextVisible ? "Hide password" : "Show password"));
      });
      host.append(button);
      });
    };
    enhance();
    const observer = new MutationObserver(enhance);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["type"] });
    return () => observer.disconnect();
  }, []);
  return null;
};

const page = isAdmin ? <AdminPanel /> : isAuth ? <AuthPage mode={window.location.pathname === "/register" ? "register" : "login"} /> : isCheckout ? <CheckoutPage /> : <App />;
createRoot(document.getElementById("root")!).render(<><PasswordVisibility />{page}</>);
