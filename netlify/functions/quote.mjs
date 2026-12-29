export default async function quote(request) {
  if (request.method !== "POST") {
    return Response.json(
      { error: "Method not allowed." },
      { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } },
    );
  }

  try {
    const { petType, age, pinCode, reimbursement } = await request.json();
    if (!["dog", "cat"].includes(petType)) {
      return Response.json({ error: "Choose a dog or cat to continue." }, { status: 400 });
    }
    if (!Number.isInteger(age) || age < 0 || age > 25) {
      return Response.json({ error: "Enter an age between 0 and 25 years." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(String(pinCode || ""))) {
      return Response.json({ error: "Enter a valid six-digit PIN code." }, { status: 400 });
    }
    if (![70, 80, 90].includes(Number(reimbursement))) {
      return Response.json({ error: "Choose a reimbursement option." }, { status: 400 });
    }

    const base = petType === "dog" ? 599 : 499;
    const ageFactor = age < 1 ? 1.05 : age <= 5 ? 1 : age <= 9 ? 1.28 : 1.65;
    const reimbursementFactor = { 70: 0.9, 80: 1, 90: 1.17 }[Number(reimbursement)];
    return Response.json(
      {
        petType,
        age,
        pinCode: String(pinCode),
        reimbursement: Number(reimbursement),
        monthlyEstimate: Math.round(base * ageFactor * reimbursementFactor),
        currency: "INR",
        demo: true,
        note: "Illustrative estimate only. Final rates depend on the pet, location, and selected plan.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Please send valid quote details." }, { status: 400 });
  }
}
