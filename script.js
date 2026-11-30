// ---------- 1. grab DOM ----------
const amountInput = document.querySelector(".amount input");
const msg         = document.querySelector(".message");
const btn         = document.querySelector("form button");
const fromSel     = document.querySelector("#from");
const toSel       = document.querySelector("#to");

if (!amountInput || !msg || !btn || !fromSel || !toSel) {
  throw new Error("Missing DOM node — check your HTML class/id names");
}

// ---------- 2. flag helper ----------
function updateFlag(selectEl) {
  const currCode = selectEl.value;
  const country  = typeof countryList !== "undefined" && countryList[currCode];
  if (!country) return;
  const img = selectEl.parentElement.querySelector("img");
  if (img) img.src = `https://flagsapi.com/${country}/flat/64.png`;
}

// ---------- 3. populate dropdowns ----------
if (typeof countryList !== "undefined") {
  [fromSel, toSel].forEach((sel) => {
    const keep = sel.value;                 // remember current choice
    sel.innerHTML = "";                     // wipe hard-coded <option>s
    for (const code in countryList) {
      const opt = document.createElement("option");
      opt.value = code;
      opt.textContent = code;
      sel.append(opt);
    }
    sel.value = keep || (sel === fromSel ? "USD" : "INR");
    sel.addEventListener("change", (e) => updateFlag(e.target));
    updateFlag(sel);
  });
} else {
  fromSel.addEventListener("change", (e) => updateFlag(e.target));
  toSel.addEventListener("change",   (e) => updateFlag(e.target));
}

// ---------- 4. convert on click ----------
btn.addEventListener("click", async (e) => {
  e.preventDefault();

  let amt = parseFloat(amountInput.value);
  if (!Number.isFinite(amt) || amt < 1) {
    amt = 1;
    amountInput.value = "1";
  }

  const from = fromSel.value.toUpperCase();
  const to   = toSel.value.toUpperCase();

  console.log("converting:", amt, from, "->", to);

  if (from === to) {
    msg.textContent = `${amt} ${from} = ${amt} ${to}`;
    return;
  }

  try {
    // ✅ WORKING endpoint: api.frankfurter.dev, v1 shape
    const url = `https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    console.log("api response:", data);       // { amount, base, date, rates: { INR: 83.xx } }

    const rate = data.rates[to];
    if (rate == null) throw new Error(`No rate for ${to}`);

    const converted = (amt * rate).toFixed(2);
    msg.textContent = `${amt} ${from} = ${converted} ${to}`;
  } catch (err) {
    msg.textContent = `Error: ${err.message}`;
    console.error("fetch failed:", err);
  }
});