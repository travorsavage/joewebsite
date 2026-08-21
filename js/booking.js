/* JOE Tour Guide & Travel — booking & payment flow (front-end demo simulation) */
(function(){
  "use strict";

  const PACKAGES = {
    explorer:  { name:"Safari Explorer",        price: 480,  unit:"per person / 3 days", desc:"Maasai Mara game drives, sundowners & a guided bush walk." },
    beach:     { name:"Beach Escape",            price: 320,  unit:"per person / 3 nights", desc:"Diani Beach stay with dhow sailing & a snorkelling trip." },
    combo:     { name:"Kilimanjaro & Coast",      price: 890,  unit:"per person / 7 days", desc:"Amboseli safari flowing into a Diani coastline finish." },
    custom:    { name:"Custom Adventure",         price: 650,  unit:"per person / flexible", desc:"Tell us your dates — JOE designs the itinerary around you." },
    bushcamp:  { name:"Bush Fitness Camp",        price: 210,  unit:"per person / weekend", desc:"Sunrise bootcamp, trail runs & recovery yoga in the bush." }
  };

  const state = {
    step: 1,
    package: null,
    guests: 2,
    payMethod: "card"
  };

  const $ = (sel, ctx) => (ctx||document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx||document).querySelectorAll(sel));

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("#booking-form");
    if (!form) return; // booking.js only runs on booking page

    /* preselect a package via ?package=xxx */
    const params = new URLSearchParams(location.search);
    const preselect = params.get("package");

    /* ---- Step 1: package selection ---- */
    const pkgOptions = $$(".pkg-option");
    pkgOptions.forEach(opt => {
      opt.addEventListener("click", () => selectPackage(opt.dataset.pkg));
    });
    function selectPackage(key){
      state.package = key;
      pkgOptions.forEach(o => o.classList.toggle("selected", o.dataset.pkg === key));
      updateSummary();
    }
    if (preselect && PACKAGES[preselect]) selectPackage(preselect);
    else selectPackage(pkgOptions[0]?.dataset.pkg);

    /* ---- Guest stepper ---- */
    const guestCount = $("#guest-count");
    $("#guest-minus")?.addEventListener("click", () => {
      state.guests = Math.max(1, state.guests - 1);
      guestCount.textContent = state.guests;
      updateSummary();
    });
    $("#guest-plus")?.addEventListener("click", () => {
      state.guests = Math.min(12, state.guests + 1);
      guestCount.textContent = state.guests;
      updateSummary();
    });

    /* ---- Payment method toggle ---- */
    $$(".pay-method").forEach(m => {
      m.addEventListener("click", () => {
        $$(".pay-method").forEach(x => x.classList.remove("selected"));
        m.classList.add("selected");
        state.payMethod = m.dataset.method;
        const cardFields = $("#card-fields");
        if (cardFields) cardFields.style.display = state.payMethod === "card" ? "block" : "none";
        const altNote = $("#alt-pay-note");
        if (altNote) altNote.style.display = state.payMethod === "card" ? "none" : "block";
      });
    });

    /* ---- Card input formatting ---- */
    const cardNumber = $("#card-number");
    if (cardNumber){
      cardNumber.addEventListener("input", () => {
        let v = cardNumber.value.replace(/\D/g,"").slice(0,16);
        cardNumber.value = v.replace(/(.{4})/g,"$1 ").trim();
        $("#cv-number").textContent = (v.padEnd(16,"•")).replace(/(.{4})/g,"$1 ").trim();
      });
    }
    const cardExpiry = $("#card-expiry");
    if (cardExpiry){
      cardExpiry.addEventListener("input", () => {
        let v = cardExpiry.value.replace(/\D/g,"").slice(0,4);
        if (v.length > 2) v = v.slice(0,2) + "/" + v.slice(2);
        cardExpiry.value = v;
        $("#cv-expiry").textContent = v || "MM/YY";
      });
    }
    const cardCvv = $("#card-cvv");
    if (cardCvv) cardCvv.addEventListener("input", () => { cardCvv.value = cardCvv.value.replace(/\D/g,"").slice(0,3); });
    const cardName = $("#card-name");
    if (cardName) cardName.addEventListener("input", () => { $("#cv-name").textContent = cardName.value.toUpperCase() || "YOUR NAME"; });

    /* ---- Step navigation ---- */
    $$(".step-next").forEach(btn => btn.addEventListener("click", () => goStep(state.step + 1)));
    $$(".step-back").forEach(btn => btn.addEventListener("click", () => goStep(state.step - 1)));

    function goStep(n){
      if (n > state.step && !validateStep(state.step)) return;
      if (n < 1 || n > 4) return;
      state.step = n;
      $$(".form-step").forEach(s => s.classList.toggle("active", parseInt(s.dataset.step,10) === n));
      $$(".bp-step").forEach(s => {
        const idx = parseInt(s.dataset.step,10);
        s.classList.toggle("active", idx === n);
        s.classList.toggle("done", idx < n);
      });
      updateSummary();
      $(".booking-card")?.scrollIntoView({ behavior:"smooth", block:"start" });
      if (n === 4) processPayment();
    }

    function validateStep(step){
      let ok = true;
      if (step === 1){
        if (!state.package){ window.showToast("Choose a package to continue"); ok = false; }
      }
      if (step === 2){
        ["#full-name","#email","#phone","#start-date"].forEach(sel => {
          const el = $(sel);
          if (!el) return;
          const field = el.closest(".field");
          const valid = el.checkValidity() && el.value.trim() !== "";
          field.classList.toggle("error", !valid);
          if (!valid) ok = false;
        });
      }
      if (step === 3 && state.payMethod === "card"){
        ["#card-name","#card-number","#card-expiry","#card-cvv"].forEach(sel => {
          const el = $(sel);
          if (!el) return;
          const field = el.closest(".field");
          const digits = el.value.replace(/\D/g,"");
          let valid = el.value.trim() !== "";
          if (sel === "#card-number") valid = digits.length === 16;
          if (sel === "#card-cvv") valid = digits.length === 3;
          if (sel === "#card-expiry") valid = /^\d{2}\/\d{2}$/.test(el.value);
          field.classList.toggle("error", !valid);
          if (!valid) ok = false;
        });
      }
      if (!ok) window.showToast("Please check the highlighted fields");
      return ok;
    }

    /* ---- Summary ---- */
    function updateSummary(){
      const pkg = PACKAGES[state.package] || Object.values(PACKAGES)[0];
      const subtotal = pkg.price * state.guests;
      const fees = Math.round(subtotal * 0.04);
      const total = subtotal + fees;

      $$("[data-sum-package]").forEach(el => el.textContent = pkg.name);
      $$("[data-sum-guests]").forEach(el => el.textContent = state.guests);
      $$("[data-sum-rate]").forEach(el => el.textContent = "$" + pkg.price + " " + pkg.unit.split("/")[1]?.trim());
      $$("[data-sum-subtotal]").forEach(el => el.textContent = "$" + subtotal.toLocaleString());
      $$("[data-sum-fees]").forEach(el => el.textContent = "$" + fees.toLocaleString());
      $$("[data-sum-total]").forEach(el => el.textContent = "$" + total.toLocaleString());

      state._computed = { pkg, subtotal, fees, total };
    }
    updateSummary();

    /* ---- Payment simulation + confirmation ---- */
    function processPayment(){
      const processing = $(".pay-processing");
      const confirmWrap = $(".confirm-wrap");
      const stepPanel = $('.form-step[data-step="4"]');
      processing.classList.add("active");
      confirmWrap.classList.remove("active");

      setTimeout(() => {
        processing.classList.remove("active");
        confirmWrap.classList.add("active");
        buildConfirmation();
        window.showToast("Payment confirmed — booking secured!");
      }, 2200);
    }

    function genBookingId(){
      const rand = Math.random().toString(36).slice(2,6).toUpperCase();
      const time = Date.now().toString(36).slice(-4).toUpperCase();
      return `JOE-${time}${rand}`;
    }

    function buildConfirmation(){
      const c = state._computed;
      const bookingId = genBookingId();
      state.lastBooking = {
        id: bookingId,
        date: new Date(),
        name: $("#full-name")?.value || "Guest",
        email: $("#email")?.value || "",
        phone: $("#phone")?.value || "",
        startDate: $("#start-date")?.value || "",
        guests: state.guests,
        package: c.pkg.name,
        rate: c.pkg.price,
        subtotal: c.subtotal,
        fees: c.fees,
        total: c.total,
        method: state.payMethod
      };
      $("#booking-id-text").textContent = bookingId;
      $("#rp-name").textContent = state.lastBooking.name;
      $("#rp-package").textContent = state.lastBooking.package;
      $("#rp-guests").textContent = state.lastBooking.guests;
      $("#rp-date").textContent = state.lastBooking.startDate || "To be confirmed";
      $("#rp-total").textContent = "$" + state.lastBooking.total.toLocaleString();
      $("#rp-id").textContent = bookingId;
      $("#rp-issued").textContent = state.lastBooking.date.toLocaleDateString(undefined,{ year:"numeric", month:"short", day:"numeric" });
    }

    /* ---- Download PDF receipt via jsPDF ---- */
    $("#download-receipt")?.addEventListener("click", () => {
      const b = state.lastBooking;
      if (!b){ window.showToast("Complete your booking first"); return; }
      try{
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit:"pt", format:"a4" });
        const goldRGB = [217,165,82];
        const inkRGB = [22,20,15];
        const dimRGB = [110,102,86];

        // header band
        doc.setFillColor(13,27,18);
        doc.rect(0,0,595,110,"F");
        doc.setTextColor(...goldRGB);
        doc.setFont("times","bold");
        doc.setFontSize(22);
        doc.text("JOE Tour Guide & Travel", 48, 52);
        doc.setFont("helvetica","normal");
        doc.setFontSize(9);
        doc.setTextColor(230,225,210);
        doc.text("EXPLORE KENYA. EXPERIENCE MORE.", 48, 70);
        doc.setTextColor(255,255,255);
        doc.setFontSize(11);
        doc.text("Payment Receipt", 48, 92);

        doc.setTextColor(...inkRGB);
        doc.setFont("helvetica","bold");
        doc.setFontSize(11);
        doc.text("Receipt No.", 400, 40);
        doc.setFont("courier","normal");
        doc.text(b.id, 400, 56);
        doc.setFont("helvetica","normal");
        doc.setFontSize(9);
        doc.setTextColor(...dimRGB);
        doc.text("Issued " + b.date.toLocaleString(), 400, 72);

        let y = 150;
        doc.setTextColor(...inkRGB);
        doc.setFont("helvetica","bold");
        doc.setFontSize(13);
        doc.text("Guest Details", 48, y);
        doc.setDrawColor(217,165,82);
        doc.line(48, y+8, 547, y+8);
        y += 30;
        doc.setFont("helvetica","normal");
        doc.setFontSize(10.5);
        const guestLines = [
          ["Full name", b.name],
          ["Email", b.email],
          ["Phone", b.phone || "—"],
          ["Preferred start date", b.startDate || "To be confirmed"],
          ["Guests", String(b.guests)]
        ];
        guestLines.forEach(([label, val]) => {
          doc.setTextColor(...dimRGB); doc.text(label, 48, y);
          doc.setTextColor(...inkRGB); doc.text(String(val), 220, y);
          y += 22;
        });

        y += 14;
        doc.setFont("helvetica","bold");
        doc.setFontSize(13);
        doc.setTextColor(...inkRGB);
        doc.text("Trip & Payment", 48, y);
        doc.line(48, y+8, 547, y+8);
        y += 30;

        doc.setFont("helvetica","normal");
        doc.setFontSize(10.5);
        const rows = [
          ["Package", b.package],
          ["Rate", "$" + b.rate.toLocaleString() + " per person"],
          ["Subtotal (" + b.guests + " guest" + (b.guests>1?"s":"") + ")", "$" + b.subtotal.toLocaleString()],
          ["Service & booking fee", "$" + b.fees.toLocaleString()],
          ["Payment method", b.method === "card" ? "Credit / Debit Card" : b.method.toUpperCase()]
        ];
        rows.forEach(([label, val]) => {
          doc.setTextColor(...dimRGB); doc.text(label, 48, y);
          doc.setTextColor(...inkRGB); doc.text(String(val), 400, y);
          y += 22;
        });

        y += 10;
        doc.setFillColor(247,242,231);
        doc.rect(48, y, 499, 46, "F");
        doc.setFont("helvetica","bold");
        doc.setFontSize(13);
        doc.setTextColor(...inkRGB);
        doc.text("Total Paid", 64, y + 29);
        doc.setTextColor(169,119,58);
        doc.setFontSize(18);
        doc.text("$" + b.total.toLocaleString(), 480, y + 30, { align:"right" });

        y += 78;
        doc.setDrawColor(76,175,125);
        doc.setLineWidth(1.4);
        doc.roundedRect(48, y, 90, 28, 5, 5);
        doc.setTextColor(76,175,125);
        doc.setFontSize(11);
        doc.setFont("helvetica","bold");
        doc.text("PAID", 93, y + 19, { align:"center" });

        y += 60;
        doc.setDrawColor(220,214,196);
        doc.setLineWidth(0.6);
        doc.line(48, y, 547, y);
        y += 22;
        doc.setFont("helvetica","normal");
        doc.setFontSize(9);
        doc.setTextColor(...dimRGB);
        doc.text("JOE Tour Guide & Travel · Nairobi, Kenya · hello@joetourguide.co.ke · +254 700 000 000", 48, y);
        y += 16;
        doc.text("This is a demo receipt generated in your browser for preview purposes.", 48, y);

        doc.save(`${b.id}-receipt.pdf`);
        window.showToast("Receipt downloaded");
      } catch(err){
        console.error(err);
        window.showToast("Could not generate PDF — try again");
      }
    });

    $("#email-receipt")?.addEventListener("click", () => {
      if (!state.lastBooking){ window.showToast("Complete your booking first"); return; }
      window.showToast(`Receipt sent to ${state.lastBooking.email} (demo)`);
    });

    $("#new-booking")?.addEventListener("click", () => {
      location.href = "booking.html";
    });
  });
})();
