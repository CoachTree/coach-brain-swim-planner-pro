/** @jest-environment node */
// GitHub Ubuntu includes Chrome and ChromeDriver. For a local run, set
// COACH_MOBILE_TEST=1 with matching binaries in PATH. No live accounts.
const { execFileSync, spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { setTimeout: delay } = require("timers/promises");

const enabled = process.env.COACH_MOBILE_TEST === "1" ||
  (process.env.GITHUB_ACTIONS === "true" && process.env.RUNNER_OS === "Linux");

async function until(read, label, timeout = 8000) {
  const end = Date.now() + timeout;
  do {
    const value = await read();
    if (value) return value;
    await delay(100);
  } while (Date.now() < end);
  throw new Error("Timed out waiting for " + label);
}

function driverRequest(route, data) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: "127.0.0.1", port: 9515, path: route,
      method: data === undefined ? "GET" : data === null ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
    }, res => {
      let body = "";
      res.on("data", chunk => { body += chunk; });
      res.on("end", () => {
        try {
          const { value } = JSON.parse(body);
          if (res.statusCode >= 400) reject(new Error(value.message));
          else resolve(value);
        } catch (error) { reject(error); }
      });
    });
    req.on("error", reject);
    req.setTimeout(15000, () => req.destroy(new Error("Driver timeout")));
    req.end(data ? JSON.stringify(data) : undefined);
  });
}

function serveBuild(root) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const file = path.resolve(root, "." + (url.pathname === "/" ? "/index.html" : url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
    // Keep the production bundle intact. Prevent external scripts, requests and analytics.
    res.setHeader("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'none'");
    res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
    fs.createReadStream(file).pipe(res);
  });
}

async function checkPhone(url, width, height) {
  const session = await driverRequest("/session", { capabilities: { alwaysMatch: {
    browserName: "chrome",
    "goog:chromeOptions": {
      args: ["--headless=new", "--disable-background-networking", "--no-first-run"],
      mobileEmulation: { deviceMetrics: { width, height, pixelRatio: 2, mobile: true, touch: true } },
    },
  } } });
  const base = "/session/" + session.sessionId;
  const js = (script, ...args) => driverRequest(base + "/execute/sync", { script, args });
  const get = id => '[data-testid="' + id + '"]';
  const tap = async selector => {
    const elem = await driverRequest(base + "/element", { using: "css selector", value: selector });
    await driverRequest(base + "/element/" + Object.values(elem)[0] + "/click", {});
  };
  try {
    await driverRequest(base + "/url", { url });
    await until(() => js("return !!document.querySelector(arguments[0])", get("generate-button")), "builder");
    expect(await js("return innerWidth")).toBe(width);
    expect(await js("return document.querySelectorAll(arguments[0]).length", get("free-result-pro-offer"))).toBe(0);
    await js("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})");
    await tap(get("generate-button"));
    await until(() => js("return !!document.querySelector(arguments[0])", get("session-result-card")), "free result");
    await until(() => js("return window.scrollY > 0 && document.querySelector('#session-result').getBoundingClientRect().top < 200"), "result scroll");
    await delay(1200);
    const layout = await js("const rect=s=>document.querySelector(s).getBoundingClientRect(); return {header:rect('header').bottom, offer:rect(arguments[0]).top, button:rect(arguments[1]).bottom, buttonHeight:rect(arguments[1]).height, overflow:document.documentElement.scrollWidth-innerWidth}", get("free-result-pro-offer"),get("view-pro-offer"));
    console.info("Mobile result", width, JSON.stringify(layout));
    expect(layout.offer).toBeGreaterThanOrEqual(layout.header - 1);
    expect(layout.button).toBeLessThanOrEqual(height);
    expect(layout.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(layout.overflow).toBeLessThanOrEqual(1);
    await tap(get("copy-button"));
    await until(() => js("return !!window.copied"), "copy");
    expect(await js("return window.copied.length")).toBeGreaterThan(80);
    await delay(4300); // let the success toast clear before returning to the offer
    await js("document.querySelector(arguments[0]).scrollIntoView({block:'center'})", get("view-pro-offer"));
    await tap(get("view-pro-offer"));
    expect(await js("return document.activeElement.id")).toBe("coach-brain-pro-offer");
    expect(await js("return document.activeElement.getBoundingClientRect().top >= document.querySelector('header').getBoundingClientRect().bottom - 1")).toBe(true);
    const link = await js("const a=document.activeElement.querySelector('a'); return [a.href,a.textContent]");
    expect(link[0]).toBe("https://coachtree.gumroad.com/l/coach-brain-pro");
    expect(link[1]).toContain("US$39 once");
    await js("window.firstCard=document.querySelector(arguments[0]); document.querySelector(arguments[1]).scrollIntoView({block:'center'})", get("session-result-card"),get("generate-another-button"));
    await tap(get("generate-another-button"));
    await until(() => js("return !window.firstCard.isConnected && document.querySelectorAll(arguments[0]).length===1", get("free-result-pro-offer")), "one offer after regeneration");
  } finally {
    await driverRequest(base, null);
  }
}

const suite = enabled ? describe : describe.skip;
suite("isolated free session on mobile Chrome", () => {
  let dir, server, driver;
  beforeAll(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "coach-mobile-"));
    execFileSync("npm", ["run", "build"], {
      cwd: path.resolve(__dirname, "../.."),
      env: { ...process.env, NODE_ENV: "production", BUILD_PATH: dir, PUBLIC_URL: ".",
        REACT_APP_SUPABASE_URL: "https://fixture.invalid", REACT_APP_SUPABASE_PUBLISHABLE_KEY: "fixture-only" },
      timeout: 180000, stdio: "inherit",
    });
    server = serveBuild(dir);
    await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
    driver = spawn("chromedriver", ["--port=9515"], { stdio: "inherit" });
    let failure;
    driver.on("error", error => { failure = error; });
    await until(async () => {
      if (failure) throw failure;
      if (driver.exitCode !== null) throw new Error("ChromeDriver exited");
      return driverRequest("/status").then(x => x.ready, () => false);
    }, "ChromeDriver");
  }, 200000);
  afterAll(() => {
    if (driver) driver.kill();
    if (server) server.close();
    if (dir) fs.rmSync(dir, { recursive:true, force:true });
  });
  test.each([[320,568],[375,667],[390,844],[430,932]])("%i x %i", async (width,height) => {
    await checkPhone("http://127.0.0.1:" + server.address().port + "/",width,height);
  }, 45000);
});
