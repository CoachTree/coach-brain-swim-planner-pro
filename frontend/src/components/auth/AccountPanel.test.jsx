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

test("purchase check refreshes the signed-in account only and distinguishes errors from pending access", async () => {
  const before = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement("div");
  const root = createRoot(host);
  const refresh = jest.fn().mockResolvedValue(undefined);
  const user = { id: "buyer", email: "buyer@example.com" };
  const draw = (props = {}) => act(() => {
    root.render(<AccountPanel access={{ configured: true, user, refresh, ...props }} />);
  });
  const button = () => Array.from(host.querySelectorAll("button"))
    .find((node) => node.textContent === "Check Pro access");
  try {
    draw({ user: null });
    act(() => host.querySelector("button").click());
    expect(button()).toBeUndefined();
    draw();
    await act(async () => { button().click(); });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain("isn’t active");
    draw({ loading: true });
    expect(host.querySelector("button[disabled]").textContent).toBe("Checking…");
    draw({ error: "lookup failed" });
    expect(host.textContent).toContain("Couldn’t check");
    expect(host.textContent).not.toContain("isn’t active");
    draw({ user: { ...user, id: "other" } });
    expect(host.textContent).not.toContain("isn’t active");
    refresh.mockRejectedValueOnce(new Error("offline"));
    await act(async () => { button().click(); });
    expect(host.textContent).toContain("Couldn’t check");
    draw({ isPro: true });
    expect(button()).toBeUndefined();
    expect(host.querySelector('[role="status"]').textContent).toContain("Pro access is active");
  } finally {
    act(() => root.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = before;
  }
});

test("sign-in feedback stays visible, handles limits and clears the email when closed", async () => {
  const before = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement("div");
  const root = createRoot(host);
  const sendMagicLink = jest.fn().mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce({ status: 429 }).mockRejectedValueOnce(new Error("private detail"));
  const toggle = () => act(() => host.querySelector("button").click());
  const submit = () => act(async () => {
    host.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  try {
    act(() => { root.render(<AccountPanel access={{ configured: true, sendMagicLink }} />); });
    toggle();
    const input = host.querySelector("input");
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "coach@example.com");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await submit();
    expect(sendMagicLink).toHaveBeenCalledTimes(1);
    expect(sendMagicLink).toHaveBeenCalledWith("coach@example.com");
    expect(host.querySelector('[role="status"]').textContent).toContain("spam or junk");
    await submit();
    expect(host.textContent).toContain("Too many requests");
    await submit();
    expect(host.textContent).toContain("Check your connection");
    expect(host.textContent).not.toContain("private detail");
    toggle();
    toggle();
    expect(host.querySelector("input").value).toBe("");
    expect(host.querySelector('[role="status"]').textContent).toBe("");
  } finally {
    act(() => root.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = before;
  }
});
