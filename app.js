// ========= Utils =========
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);
const save = (k,v) => localStorage.setItem(k,v);
const load = (k,f="") => localStorage.getItem(k) ?? f;
const enc  = s => encodeURIComponent(s);

// ========= Navbar / Drawer =========
const hamburger = $("#hamburger");
const drawer = $("#drawer");
const scrim = $("#scrim");
function closeDrawer(){ drawer.classList.remove("open"); scrim.classList.remove("show"); }
function openDrawer(){ drawer.classList.add("open"); scrim.classList.add("show"); }
hamburger.addEventListener("click", () => drawer.classList.contains("open") ? closeDrawer() : openDrawer());
scrim.addEventListener("click", closeDrawer);
$$(".nav-link").forEach(a => a.addEventListener("click", closeDrawer));

// ========= Booking Logic =========
const nameEl = $("#name");
const phoneEl = $("#phone");
const serviceEl = $("#service");
const dateEl = $("#date");
const timeSlotsEl = $("#timeSlots");
const goConfirmBtn = $("#goConfirm");

// Prefill from localStorage (if any)
if (nameEl) nameEl.value = load("name");
if (phoneEl) phoneEl.value = load("phone");
if (serviceEl) serviceEl.value = load("service");
if (dateEl) dateEl.value = load("date");

// Date: min = today
if (dateEl){
  const t = new Date();
  const yyyy = t.getFullYear(), mm = String(t.getMonth()+1).padStart(2,"0"), dd = String(t.getDate()).padStart(2,"0");
  dateEl.setAttribute("min", `${yyyy}-${mm}-${dd}`);
}

// Build time slots (change as you like)
const ALL_SLOTS = [
  "10:00 - 10:30 AM","10:30 - 11:00 AM","11:00 - 11:30 AM","11:30 - 12:00 PM",
  "12:00 - 12:30 PM","12:30 - 01:00 PM","01:00 - 01:30 PM","01:30 - 02:00 PM"
];

// Optional: mock booked slots per date (for demo)
function getBookedFor(dateStr){
  // Example: block first two slots on Sundays
  const d = new Date(dateStr);
  if (!dateStr || isNaN(d)) return [];
  const sun = d.getDay() === 0;
  return sun ? [ALL_SLOTS[0], ALL_SLOTS[1]] : [];
}

function renderSlots(){
  if (!timeSlotsEl) return;
  timeSlotsEl.innerHTML = "";
  const selectedTime = load("time");
  const booked = getBookedFor(dateEl.value);

  ALL_SLOTS.forEach(label => {
    const btn = document.createElement("button");
    btn.className = "slot";
    btn.textContent = label;

    if (booked.includes(label)){
      btn.classList.add("disabled");
      btn.disabled = true;
    }
    if (label === selectedTime) btn.classList.add("selected");

    btn.addEventListener("click", () => {
      $$(".slot").forEach(s => s.classList.remove("selected"));
      btn.classList.add("selected");
      save("time", label);
      validate();
    });

    timeSlotsEl.appendChild(btn);
  });
}

function validate(){
  const ok = (nameEl.value.trim().length >= 2) &&
             (/^\d{8,}$/.test(phoneEl.value.trim())) &&
             (serviceEl.value.trim() !== "") &&
             (dateEl.value.trim() !== "") &&
             !!load("time");
  goConfirmBtn.disabled = !ok;
}

// Save on change
if (nameEl) nameEl.addEventListener("input",  () => { save("name", nameEl.value.trim()); validate(); });
if (phoneEl) phoneEl.addEventListener("input", () => { save("phone", phoneEl.value.trim()); validate(); });
if (serviceEl) serviceEl.addEventListener("change", () => { save("service", serviceEl.value); validate(); });
if (dateEl) dateEl.addEventListener("change", () => { save("date", dateEl.value); renderSlots(); validate(); });

// Initial render
renderSlots();
validate();

// Continue -> fill confirm summary + scroll
goConfirmBtn?.addEventListener("click", () => {
  // write summary now
  $("#c-name").textContent = load("name","—");
  $("#c-phone").textContent = load("phone","—");
  $("#c-service").textContent = load("service","—");
  $("#c-date").textContent = load("date","—");
  $("#c-time").textContent = load("time","—");

  // smooth scroll to confirm
  document.querySelector("#confirm")?.scrollIntoView({behavior:"smooth"});
});

// ========= Confirm Actions =========
const WHATSAPP_NUMBER = "919893362709";   // <-- CHANGE to your parlour WhatsApp (country code + number, no +)
const PARLOUR_EMAIL  = "mayankdahare@gmail.com"; // <-- CHANGE to your email

function buildMessage(){
  return `Booking Confirmation ✅
--------------------
👤 Name: ${load("name","—")}
📞 Phone: ${load("phone","—")}
💇 Service: ${load("service","—")}
📅 Date: ${load("date","—")}
⏰ Time: ${load("time","—")}

Thank you for booking with us!`;
}

$("#whatsappBtn")?.addEventListener("click", () => {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${enc(buildMessage())}`;
  window.open(url, "_blank");
});

$("#gmailBtn")?.addEventListener("click", () => {
  const subject = enc("Booking Confirmation ✅");
  const body = enc(buildMessage());
  const url = `mailto:${PARLOUR_EMAIL}?subject=${subject}&body=${body}`;
  window.location.href = url;
});

$("#resetBtn")?.addEventListener("click", () => {
  ["name","phone","service","date","time"].forEach(k => localStorage.removeItem(k));
  if (nameEl) nameEl.value = "";
  if (phoneEl) phoneEl.value = "";
  if (serviceEl) serviceEl.value = "";
  if (dateEl) dateEl.value = "";
  renderSlots();
  validate();
  document.querySelector("#booking")?.scrollIntoView({behavior:"smooth"});
});



  // ⚡ Replace with your own Gemini API Key
  const API_KEY = "AIzaSyAYOexmP9Nz-UbjKWilsh32bryu1jWPfsw";

  const chatSection = document.getElementById("chatSection");
  const chatToggle = document.getElementById("chatToggle");
  const chatBox = document.getElementById("chatBox");
  const userInput = document.getElementById("userInput");
  const sendBtn = document.getElementById("sendBtn");

  // Toggle Chat Section
  chatToggle.addEventListener("click", () => {
    chatSection.style.display =
      chatSection.style.display === "flex" ? "none" : "flex";
  });

  // Add message to chat box
  function addMessage(message, className) {
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${className}`;
    msgDiv.innerText = message;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  // Send user message
  sendBtn.addEventListener("click", async () => {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, "user-msg");
    userInput.value = "";

    const thinkingMsg = document.createElement("div");
    thinkingMsg.className = "message ai-msg";
    thinkingMsg.innerText = "⏳ Thinking...";
    chatBox.appendChild(thinkingMsg);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text }] }],
          }),
        }
      );

      const data = await response.json();
      console.log("Gemini Response:", data);

      const aiMsg =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "⚠️ No response from Gemini";

      thinkingMsg.remove();
      addMessage(aiMsg, "ai-msg");
    } catch (error) {
      thinkingMsg.remove();
      addMessage("❌ Error: Unable to connect.", "ai-msg");
      console.error(error);
    }
  });

  // Enter key to send
  userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      sendBtn.click();
    }
  });

