import React, { act } from "react";
import { createRoot } from "react-dom/client";
import AccountPanel from "./AccountPanel";

test("a buyer can find Sign in, understand PDF delivery and check activation", () => {
  const before = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement("div");
  const root = createRoot(host);
  const draw = (user, isPro) => act(() => {
    root.render(<AccountPanel access={{ configured: true, user, isPro }} />);
  });
  try {
    draw(null, false);
    const toggle = host.querySelector("button");
    expect(toggle.textContent.trim()).toBe("Sign in");
    act(() => toggle.click());
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector('input[type="email"]')).not.toBeNull();
    expect(host.textContent).toContain("Gumroad PDF is your start guide");
    expect(host.textContent).toContain("24 hours");
    const user = { email: "test@example.com" };
    draw(user, false);
    expect(host.textContent).toContain(user.email);
    expect(host.textContent).toContain("reply to your receipt");
    draw(user, true);
    expect(host.textContent).toContain("Your Pro access is active");
    expect(host.textContent).not.toContain("Already paid");
  } finally {
    act(() => root.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = before;
  }
});
