const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "public");
const port = Number(process.env.PORT) || 3000;
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
};

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  const petHealthMatch = url.pathname.match(/^\/api\/pets\/(poppy|miso)\/health$/);
  if (request.method === "GET" && petHealthMatch) {
    const isCat = petHealthMatch[1] === "miso";
    return sendJson(response, 200, {
      petId: petHealthMatch[1],
      petName: isCat ? "Miso" : "Poppy",
      species: isCat ? "cat" : "dog",
      emoji: isCat ? "🐈" : "🐕",
      headline: "Small signals matter.",
      metrics: [
        { kind: "WEIGHT TRACKING", title: "Weight over time", value: isCat ? "4.6" : "11.2", unit: "kg", note: "Recorded today · 8-week trend", range: "8 WEEKS", chart: "M0 70 C34 61 47 66 72 52S112 58 139 42 182 48 208 34 245 45 276 25 320 31 360 14" },
        { kind: "VET VISITS", title: "Next vet visit", value: isCat ? "In 2" : "In 3", unit: "weeks", note: "Routine checkup · reminder saved", range: "CARE LOG", chart: "M0 76 C38 75 49 75 72 67S112 69 139 56 177 60 208 48 245 54 276 37 320 40 360 25" },
        { kind: "VACCINATIONS", title: "Vaccination reminder", value: isCat ? "In 5" : "Due soon", unit: isCat ? "weeks" : "", note: "Next booster · reminder saved", range: "UP NEXT", chart: "M0 78 C32 78 52 71 72 71S112 71 139 58 180 58 208 43 250 43 276 30 326 29 360 17" },
        { kind: "SLEEP MONITORING", title: "Rest last night", value: isCat ? "14h 08m" : "10h 42m", unit: "", note: "Sleep pattern · past 7 nights", range: "7 NIGHTS", chart: "M0 52 C30 57 48 46 72 49S113 34 139 41 180 25 208 32 250 24 276 28 323 14 360 18" },
        { kind: "TEMPERATURE", title: "Latest temperature", value: isCat ? "38.2" : "38.5", unit: "°C", note: "Latest logged reading · saved to health log", range: "RECENT LOG", chart: "M0 44 C32 39 50 48 72 42S112 45 139 39 180 43 208 35 250 40 276 31 325 36 360 27" },
        { kind: "EXERCISE & MOVEMENT", title: "Active time today", value: isCat ? "43" : "57", unit: "min", note: "Walks and play · movement log", range: "TODAY", chart: "M0 80 C28 78 50 65 72 68S110 48 139 55 180 33 208 42 250 26 276 31 320 13 360 17" },
      ],
      updatedAt: new Date().toISOString(),
      demo: true,
    });
  }

  if (request.method === "POST" && url.pathname === "/api/quote") {
    try {
      const body = await readJson(request);
      const { petType, age, pinCode, reimbursement } = body;
      if (!["dog", "cat"].includes(petType)) return sendJson(response, 400, { error: "Choose a dog or cat to continue." });
      if (!Number.isInteger(age) || age < 0 || age > 25) return sendJson(response, 400, { error: "Enter an age between 0 and 25 years." });
      if (!/^\d{6}$/.test(String(pinCode || ""))) return sendJson(response, 400, { error: "Enter a valid six-digit PIN code." });
      if (![70, 80, 90].includes(Number(reimbursement))) return sendJson(response, 400, { error: "Choose a reimbursement option." });

      const base = petType === "dog" ? 599 : 499;
      const ageFactor = age < 1 ? 1.05 : age <= 5 ? 1 : age <= 9 ? 1.28 : 1.65;
      const reimbursementFactor = { 70: 0.9, 80: 1, 90: 1.17 }[Number(reimbursement)];
      const monthlyEstimate = Math.round(base * ageFactor * reimbursementFactor);
      return sendJson(response, 200, {
        petType,
        age,
        pinCode: String(pinCode),
        reimbursement: Number(reimbursement),
        monthlyEstimate,
        currency: "INR",
        demo: true,
        note: "Illustrative estimate only. Final rates depend on the pet, location, and selected plan.",
      });
    } catch (error) {
      return sendJson(response, error.statusCode || 400, { error: error.message || "Please check the quote details and try again." });
    }
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD, POST" });
    return response.end("Method not allowed");
  }

  const requestedPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.resolve(root, `.${requestedPath}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return response.end("Not found");
    }
    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  });
});

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let raw = "";
    request.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 10_000) {
        const error = new Error("That quote request is too large.");
        error.statusCode = 413;
        reject(error);
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(raw || "{}"));
      } catch {
        reject(new Error("Please send valid quote details."));
      }
    });
    request.on("error", reject);
  });
}

server.listen(port, () => {
  console.log(`myPookies is running at http://localhost:${port}`);
});
