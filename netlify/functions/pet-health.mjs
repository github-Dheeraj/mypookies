export default async function petHealth(request) {
  if (request.method !== "GET") {
    return Response.json(
      { error: "Method not allowed." },
      { status: 405, headers: { Allow: "GET", "Cache-Control": "no-store" } },
    );
  }

  const petId = new URL(request.url).searchParams.get("pet");
  if (!["poppy", "miso"].includes(petId)) {
    return Response.json({ error: "Pet profile not found." }, { status: 404 });
  }

  const isCat = petId === "miso";
  const metrics = [
    { kind: "WEIGHT TRACKING", title: "Weight over time", value: isCat ? "4.6" : "11.2", unit: "kg", note: "Recorded today · 8-week trend", range: "8 WEEKS", chart: "M0 70 C34 61 47 66 72 52S112 58 139 42 182 48 208 34 245 45 276 25 320 31 360 14" },
    { kind: "VET VISITS", title: "Next vet visit", value: isCat ? "In 2" : "In 3", unit: "weeks", note: "Routine checkup · reminder saved", range: "CARE LOG", chart: "M0 76 C38 75 49 75 72 67S112 69 139 56 177 60 208 48 245 54 276 37 320 40 360 25" },
    { kind: "VACCINATIONS", title: "Vaccination reminder", value: isCat ? "In 5" : "Due soon", unit: isCat ? "weeks" : "", note: "Next booster · reminder saved", range: "UP NEXT", chart: "M0 78 C32 78 52 71 72 71S112 71 139 58 180 58 208 43 250 43 276 30 326 29 360 17" },
    { kind: "SLEEP MONITORING", title: "Rest last night", value: isCat ? "14h 08m" : "10h 42m", unit: "", note: "Sleep pattern · past 7 nights", range: "7 NIGHTS", chart: "M0 52 C30 57 48 46 72 49S113 34 139 41 180 25 208 32 250 24 276 28 323 14 360 18" },
    { kind: "TEMPERATURE", title: "Latest temperature", value: isCat ? "38.2" : "38.5", unit: "°C", note: "Latest logged reading · saved to health log", range: "RECENT LOG", chart: "M0 44 C32 39 50 48 72 42S112 45 139 39 180 43 208 35 250 40 276 31 325 36 360 27" },
    { kind: "EXERCISE & MOVEMENT", title: "Active time today", value: isCat ? "43" : "57", unit: "min", note: "Walks and play · movement log", range: "TODAY", chart: "M0 80 C28 78 50 65 72 68S110 48 139 55 180 33 208 42 250 26 276 31 320 13 360 17" },
  ];

  return Response.json(
    {
      petId,
      petName: isCat ? "Miso" : "Poppy",
      species: isCat ? "cat" : "dog",
      emoji: isCat ? "🐈" : "🐕",
      headline: "Small signals matter.",
      metrics,
      updatedAt: new Date().toISOString(),
      demo: true,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
