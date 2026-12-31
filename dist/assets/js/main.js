const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const DEFAULT_TRACK = "Customer chat";
const courseGrid = $("#course-grid");
const defaultGrid = courseGrid ? courseGrid.innerHTML : "";
const toast = $("#toast");
let toastTimer;
let lastFocus = null;

const extraCourses = {
  "Saved replies": [
    card({ title: "Common-question replies", track: "Saved replies", image: "assets/images/product/11.jpg", badge: "CORE", mode: "Replies", blurb: "Write the answers your team already gives for shipping, billing, and account questions.", who: "Admin", keeps: "Reply text", does: "Send on match", plan: "Starter and above", note: "Agents can still type a manual reply on the same thread." }),
    card({ title: "Reply library", track: "Saved replies", image: "assets/images/product/12.jpg", badge: "ADMIN", mode: "Content", blurb: "Administrators edit the prepared answers. The change is available the next time that question comes in.", who: "Admin", keeps: "Versions", does: "Edit content", plan: "Organization", note: "This is configured text, not a model trained on your tickets." }),
    card({ title: "When a reply is not enough", track: "Saved replies", image: "assets/images/product/13.jpg", badge: "HANDOFF", mode: "Agent", blurb: "If the prepared answer does not cover the question, the request stays open for a person.", who: "Agent", keeps: "The thread", does: "Take over", plan: "Team and above", note: "The saved reply and the manual reply both stay in the history." })
  ],
  "Issue tracking": [
    card({ title: "Request from a chat", track: "Issue tracking", image: "assets/images/product/14.jpg", badge: "CORE", mode: "Requests", blurb: "An enquiry becomes a request with a reference, a category, and a priority.", who: "Agent", keeps: "Reference", does: "Open a request", plan: "Team and above", note: "The chat and the request stay linked." }),
    card({ title: "Owners and priorities", track: "Issue tracking", image: "assets/images/product/15.jpg", badge: "QUEUE", mode: "Assign", blurb: "Put a name on the request and mark how urgent it is, so the queue is readable.", who: "Lead", keeps: "Owner", does: "Assign", plan: "Team and above", note: "Unassigned requests stay visible to the lead." }),
    card({ title: "Tags for similar issues", track: "Issue tracking", image: "assets/images/product/16.jpg", badge: "SORT", mode: "Tags", blurb: "Tag a request so a later search can find the same kind of problem.", who: "Agent", keeps: "Tags", does: "Group issues", plan: "Starter and above", note: "Tags sit alongside the category. They do not replace it." })
  ],
  Resolution: [
    card({ title: "Status updates", track: "Resolution", image: "assets/images/product/17.jpg", badge: "WORKFLOW", mode: "Status", blurb: "Move a request from open to waiting to resolved, and keep each change.", who: "Agent", keeps: "Status log", does: "Update status", plan: "Team and above", note: "The previous status stays in the activity history." }),
    card({ title: "Resolution notes", track: "Resolution", image: "assets/images/product/18.jpg", badge: "CLOSE", mode: "Notes", blurb: "Write what was done when the request is closed, on the same record as the chat.", who: "Agent", keeps: "The note", does: "Close the request", plan: "Team and above", note: "Customers still see their own thread. The internal note is for the team." }),
    card({ title: "Activity history", track: "Resolution", image: "assets/images/product/19.jpg", badge: "RECORD", mode: "History", blurb: "Assignments, status changes, and replies are listed in the order they happened.", who: "Lead", keeps: "Timeline", does: "Review actions", plan: "Team and above", note: "Useful when a second agent picks up the request." })
  ],
  Categories: [
    card({ title: "Support categories", track: "Categories", image: "assets/images/product/20.jpg", badge: "ADMIN", mode: "Setup", blurb: "Administrators name the categories the team files requests under.", who: "Admin", keeps: "Category list", does: "Add or rename", plan: "Starter and above", note: "Examples: delivery, billing, account access." }),
    card({ title: "Category on the request", track: "Categories", image: "assets/images/product/21.jpg", badge: "FILE", mode: "Requests", blurb: "Each request carries one category so reports can group the same kind of issue.", who: "Agent", keeps: "Category", does: "File the request", plan: "Team and above", note: "Changing the category is recorded in the activity history." }),
    card({ title: "Recurring issues", track: "Categories", image: "assets/images/product/22.jpg", badge: "REVIEW", mode: "Reports", blurb: "The dashboard can show which categories are still open and which keep returning.", who: "Lead", keeps: "Counts", does: "Spot repeats", plan: "Team and above", note: "Counts come from requests recorded in Routivrex." })
  ],
  Reporting: [
    card({ title: "Period summary", track: "Reporting", image: "assets/images/product/23.jpg", badge: "FOR LEADS", mode: "Reports", blurb: "Incoming enquiries, open requests, and resolved requests for a period you select.", who: "Lead", keeps: "The period", does: "Review volume", plan: "Team and above", note: "A summary of records in the product, not a forecast." }),
    card({ title: "Status report", track: "Reporting", image: "assets/images/product/24.jpg", badge: "QUEUE", mode: "Status", blurb: "See how many requests are open, waiting, or resolved.", who: "Lead", keeps: "Status counts", does: "Check the queue", plan: "Team and above", note: "Unresolved requests stay listed until an agent closes them." }),
    card({ title: "Category report", track: "Reporting", image: "assets/images/product/25.jpg", badge: "PATTERNS", mode: "Categories", blurb: "Group recorded requests by category to see what the team is handling most.", who: "CX manager", keeps: "Category counts", does: "Compare issues", plan: "Team and above", note: "Only categories that exist on real requests appear." })
  ],
  Access: [
    card({ title: "Administrator access", track: "Access", image: "assets/images/product/26.jpg", badge: "ADMIN", mode: "Users", blurb: "Create users, set who is an agent or a lead, and manage categories and saved replies.", who: "Admin", keeps: "User list", does: "Grant access", plan: "Organization", note: "Admin actions are part of the activity record." }),
    card({ title: "Agent access", track: "Access", image: "assets/images/product/27.jpg", badge: "AGENT", mode: "Queue", blurb: "Agents see the requests they are allowed to handle and the thread attached to each one.", who: "Agent", keeps: "Assigned work", does: "Reply and update", plan: "Team and above", note: "An agent does not configure categories or other users." }),
    card({ title: "Customer access", track: "Access", image: "assets/images/product/28.jpg", badge: "CUSTOMER", mode: "Chat", blurb: "A customer starts a conversation and returns to that thread. They do not see other people's requests.", who: "Customer", keeps: "Own thread", does: "Ask and read", plan: "Starter and above", note: "Internal resolution notes are not shown on the customer thread." })
  ],
  Plans: [
    card({ title: "Starter", track: "Plans", image: "assets/images/product/29.jpg", badge: "3 AGENTS", mode: "Monthly", blurb: "Chat, history, saved replies, and basic categories for a small team.", who: "Small team", keeps: "Inbox", does: "Start the desk", plan: "₹49/month", note: "Up to 3 agents. Request tracking with owners is on Team." }),
    card({ title: "Team", track: "Plans", image: "assets/images/product/30.jpg", badge: "15 AGENTS", mode: "Monthly", blurb: "Owners, priorities, manual replies, resolution notes, and period reports.", who: "Support team", keeps: "The queue", does: "Run the desk", plan: "₹149/month", note: "Up to 15 agents. The usual plan for a working support desk." }),
    card({ title: "Organization", track: "Plans", image: "assets/images/product/organization.jpg", badge: "EXPANDED", mode: "Monthly", blurb: "More seats, user administration, and control of categories and saved replies.", who: "Larger desk", keeps: "Admin controls", does: "Scale access", plan: "₹299/month", note: "Agent seats are agreed with you. Still no custom model training or outside integrations." })
  ]
};

function card(details) {
  return details;
}

function cardHTML(c) {
  return `<article class="course" data-title="${c.title}" data-track="${c.track}" data-who="${c.who}" data-keeps="${c.keeps}" data-does="${c.does}" data-plan="${c.plan}" data-note="${c.note}">
    <div class="course-media">
      <img src="${c.image}" alt="">
      <span class="badge badge-lime">${c.badge}</span>
      <span class="badge badge-glass">${c.mode}</span>
    </div>
    <div class="course-body">
      <h3>${c.title}</h3>
      <p class="rating">${c.blurb}</p>
      <div class="meta">
        <div><b>${c.who}</b><span>Who uses it</span></div>
        <div><b>${c.keeps}</b><span>What is kept</span></div>
        <div><b>${c.does}</b><span>What you do</span></div>
      </div>
      <div class="price-row">
        <div class="price"><b>Included</b><em>${c.plan}</em></div>
        <button class="btn btn-dark view-batch" type="button">See details</button>
      </div>
    </div>
    <p class="batch">${c.note}</p>
  </article>`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function setTrack(name, note) {
  if (!courseGrid) return;
  $$(".pill").forEach((pill) => {
    const on = pill.dataset.track === name;
    pill.classList.toggle("active", on);
    pill.setAttribute("aria-selected", on ? "true" : "false");
  });
  const grid = $("#course-grid");
  if (name === DEFAULT_TRACK) grid.innerHTML = defaultGrid;
  else if (extraCourses[name]) grid.innerHTML = extraCourses[name].map(cardHTML).join("");
  const noteEl = $("#path-note");
  if (note) {
    noteEl.hidden = false;
    noteEl.textContent = note;
  } else {
    noteEl.hidden = true;
    noteEl.textContent = "";
  }
  const reserveTrack = $("#reserve select[name=track]");
  if (reserveTrack && [...reserveTrack.options].some((o) => o.text === name)) reserveTrack.value = name;
}

function openModal(html, wide) {
  lastFocus = document.activeElement;
  $("#modal-body").innerHTML = html;
  $("#modal-card").classList.toggle("wide", !!wide);
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
  const focusable = $("#modal-body button, #modal-body input, #modal-body select, #modal-body textarea");
  if (focusable) focusable.focus();
}

function closeModal() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

const sheets = {
  about: {
    title: "About Routivrex",
    body: `<div class="sheet-copy"><p>Routivrex is a customer support and resolution platform. It gives organizations one workspace for customer enquiries, conversation history, and the work of closing a request.</p><p>The first version covers chat, saved replies, manual agent replies, request tracking, and an admin view of support activity. It does not train a custom conversational model, operate outside systems on its own, or connect third-party tools.</p></div>`
  },
  careers: {
    title: "Careers",
    body: `<div class="sheet-copy"><p>We are building the support workspace described on this page: chat records, request tracking, and admin reporting.</p><p>Write to hello@routivrex.com with the role you want. This preview does not list open jobs.</p></div>`
  },
  blog: {
    title: "Notes",
    body: `<div class="sheet-copy"><h4>Why the thread and the request stay together</h4><p>A status with no conversation, or a chat with no owner, is how enquiries get lost.</p><h4>Saved replies are not a trained model</h4><p>The first version uses answers your administrators write. An agent replies when those answers do not fit.</p><h4>What a lead should be able to see</h4><p>Open requests, resolved requests for a period, and the categories that keep returning.</p></div>`
  },
  help: {
    title: "Help",
    body: `<div class="sheet-copy"><p>Email hello@routivrex.com and we reply on business days.</p><p>Customers use the chat. Agents update the request. Administrators manage users, categories, and saved replies.</p><p>This website stores a walkthrough request only in your browser.</p></div>`
  },
  contact: {
    title: "Contact",
    body: `<div class="sheet-copy"><p>hello@routivrex.com<br><a href="https://routivrex.com">routivrex.com</a></p><p>Tell us your team size and whether you need chat only, or chat plus request tracking and reports.</p><p>Use the walkthrough form on this page and we will reply by email.</p></div>`
  },
  privacy: {
    title: "Privacy",
    body: `<div class="sheet-copy"><p>This preview stores your walkthrough request and a display name in this browser. Nothing on the form is sent to a server.</p><p>We ask for name, mobile, company, work email, and the area you want to see. Clear site data to remove it.</p></div>`
  },
  terms: {
    title: "Terms",
    body: `<div class="sheet-copy"><p>The dashboard figures on this page are a sample of the screen. They are not a customer's results and they are not a promise of response time or resolution rate.</p><p>Plans describe the first version: chat, saved replies, manual replies, request tracking, and activity reports. Custom model training and third-party integrations are not included.</p><p>Prices are monthly subscription examples for agent seats and features. Booking a walkthrough does not start a subscription.</p></div>`
  },
  cookies: {
    title: "Cookies",
    body: `<div class="sheet-copy"><p>This preview uses localStorage for a walkthrough request and a display name if you log in. No third-party advertising cookies are set.</p><p>Clear site data in your browser to remove it.</p></div>`
  }
};

function openSheet(key) {
  const sheet = sheets[key];
  if (!sheet) return;
  openModal(`<h3 id="modal-title">${sheet.title}</h3>${sheet.body}`);
}

function openBatch(item) {
  const d = item.dataset;
  openModal(`<h3 id="modal-title">${d.title}</h3>
    <p class="muted">${d.track} · ${d.plan}</p>
    <div class="batch-meta">
      <div><span>Who uses it</span><b>${d.who}</b></div>
      <div><span>What is kept</span><b>${d.keeps}</b></div>
      <div><span>What you do</span><b>${d.does}</b></div>
      <div><span>Included with</span><b>${d.plan}</b></div>
    </div>
    <p class="muted">${d.note}</p>
    <div class="modal-actions">
      <button class="btn btn-purple" type="button" id="batch-demo">Request a walkthrough</button>
      <button class="btn btn-ghost" type="button" id="batch-plans" style="width:auto">Compare plans</button>
    </div>`);
  $("#batch-demo").addEventListener("click", () => {
    closeModal();
    goDemo(d.track);
  });
  $("#batch-plans").addEventListener("click", () => {
    closeModal();
    document.getElementById("pricing").scrollIntoView({ behavior: "smooth" });
  });
}

function goDemo(track, plan) {
  const select = $("#reserve select[name=track]");
  if (track && [...select.options].some((o) => o.text === track)) select.value = track;
  document.getElementById("demo").scrollIntoView({ behavior: "smooth" });
  const note = plan ? plan + " selected. The walkthrough is not a subscription." : "Tell us what you want to see. Nothing is charged.";
  showToast(note);
  setTimeout(() => {
    const name = $("#reserve input[name=name]");
    if (name) name.focus();
  }, 450);
}

function openLogin() {
  const saved = localStorage.getItem("routivrex-name");
  openModal(`<h3 id="modal-title">${saved ? "You're in" : "Login"}</h3>
    <p class="muted">${saved ? "Signed in on this browser only. No password is stored." : "This preview signs you in on this browser. We don't store a password."}</p>
    <form id="login-form">
      <label>Work email<input name="email" type="email" required placeholder="you@company.com"></label>
      <label>Password<input name="password" type="password" required minlength="6" placeholder="At least 6 characters"></label>
      <button class="btn btn-purple btn-block" type="submit">${saved ? "Switch account" : "Continue"}</button>
    </form>`);
  $("#login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const email = form.email.value.trim();
    const name = email.split("@")[0];
    localStorage.setItem("routivrex-name", name);
    closeModal();
    paintLogin(name);
    showToast("Welcome back, " + name);
  });
}

function paintLogin(name) {
  const btn = $("#login-open");
  btn.textContent = name ? name : "Login";
}

function openCall(plan) {
  openModal(`<h3 id="modal-title">Talk to us</h3>
    <p class="muted">hello@routivrex.com. Or leave a number and we'll call on a business day. This stays in your browser.</p>
    <form id="call-form">
      <label>Name<input name="name" required></label>
      <label>Mobile<input name="phone" required inputmode="numeric" placeholder="98765 43210"></label>
      <label>Area
        <select name="track">
          <option>Customer chat</option>
          <option>Saved replies</option>
          <option>Issue tracking</option>
          <option>Resolution</option>
          <option>Categories</option>
          <option>Reporting</option>
          <option>Access</option>
          <option>Plans</option>
        </select>
      </label>
      <label>Plan<input name="plan" value="${plan || "Not sure yet"}"></label>
      <button class="btn btn-lime btn-block" type="submit">Request a call</button>
    </form>`);
  $("#call-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    closeModal();
    showToast("Request saved. We'll use it when this form is connected.");
  });
}

const tourSteps = [
  { label: "Chat", kicker: "CUSTOMER ENQUIRY", title: "The question and the history stay in one thread.", text: "A customer writes in. Timestamps and messages stay on the conversation, with a request reference." },
  { label: "Requests", kicker: "AGENT WORKSPACE", title: "A saved reply, or a person, on the same request.", text: "Common questions can use a prepared answer. An agent takes over, sets status, and writes the resolution when that is not enough." },
  { label: "Reports", kicker: "ADMIN VIEW", title: "Leads see what is open, resolved, and repeating.", text: "The dashboard summarizes enquiries and requests already recorded in Routivrex. It does not train a model or call outside systems." }
];

function openTour(index = 0) {
  const step = tourSteps[index];
  openModal(`<h3 id="modal-title">Product tour</h3>
    <div class="tour-steps">${tourSteps.map((s, i) => `<button type="button" data-step="${i}" class="${i === index ? "on" : ""}">${s.label}</button>`).join("")}</div>
    <div class="tour-panel"><span>${step.kicker}</span><h3 style="margin:8px 0">${step.title}</h3><p>${step.text}</p></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" id="tour-prev" style="width:auto" ${index === 0 ? "disabled" : ""}>Back</button>
      <button class="btn btn-lime" type="button" id="tour-next">${index === tourSteps.length - 1 ? "Book a walkthrough" : "Next"}</button>
    </div>`, true);
  $$("[data-step]").forEach((btn) => btn.addEventListener("click", () => openTour(Number(btn.dataset.step))));
  $("#tour-prev").addEventListener("click", () => openTour(index - 1));
  $("#tour-next").addEventListener("click", () => {
    if (index === tourSteps.length - 1) {
      closeModal();
      goDemo(DEFAULT_TRACK);
    } else openTour(index + 1);
  });
}

function fieldError(input, message) {
  const field = input.closest(".field");
  field.classList.toggle("error", !!message);
  let err = field.querySelector(".err");
  if (message) {
    if (!err) {
      err = document.createElement("span");
      err.className = "err";
      field.appendChild(err);
    }
    err.textContent = message;
  } else if (err) err.remove();
}

$$(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    setTrack(pill.dataset.track);
    $("#nav").classList.remove("open");
  });
});

courseGrid?.addEventListener("click", (event) => {
  const btn = event.target.closest(".view-batch");
  if (!btn) return;
  openBatch(btn.closest(".course"));
});

document.addEventListener("click", (event) => {
  const jump = event.target.closest("[data-jump]");
  if (jump) setTrack(jump.dataset.jump);
  const sheet = event.target.closest("[data-sheet]");
  if (sheet) {
    event.preventDefault();
    openSheet(sheet.dataset.sheet);
    $("#nav").classList.remove("open");
  }
});

$$(".choose-plan").forEach((btn) => {
  btn.addEventListener("click", () => {
    const plan = btn.dataset.plan;
    $$(".plan").forEach((planCard) => planCard.classList.toggle("pulse", planCard.dataset.plan === plan));
    if (plan === "Organization") openCall(plan);
    else goDemo($("#reserve select[name=track]").value, plan);
  });
});

$("#reserve").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.name;
  const phone = form.phone;
  const company = form.company;
  const email = form.email;
  const digits = phone.value.replace(/\D/g, "");
  fieldError(name, name.value.trim().length < 2 ? "Enter your full name." : "");
  fieldError(phone, digits.length !== 10 ? "Enter a 10-digit mobile number." : "");
  fieldError(company, company.value.trim().length < 2 ? "Enter your company." : "");
  fieldError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? "" : "Enter a valid work email.");
  const invalid = [name, phone, company, email].some((input) => input.closest(".field").classList.contains("error"));
  if (invalid) return;
  const booking = {
    name: name.value.trim(),
    phone: digits,
    company: company.value.trim(),
    email: email.value.trim(),
    track: form.track.value
  };
  localStorage.setItem("routivrex-demo", JSON.stringify(booking));
  form.hidden = true;
  const done = document.createElement("div");
  done.className = "form-success";
  done.innerHTML = `<div class="big">✓</div><h3>Request saved, ${booking.name.split(" ")[0]}</h3><p>${booking.track} for ${booking.company}.<br>We'll use ${booking.email} when this form is connected. Nothing is charged.</p><button class="btn btn-ghost" type="button" id="book-again" style="margin-top:14px">Submit another</button>`;
  form.insertAdjacentElement("afterend", done);
  $("#book-again").addEventListener("click", () => {
    done.remove();
    form.hidden = false;
    form.reset();
  });
});

$("#login-open").addEventListener("click", openLogin);
$("#login-mobile").addEventListener("click", () => {
  $("#nav").classList.remove("open");
  $("#burger").setAttribute("aria-expanded", "false");
  openLogin();
});
$("#tour-open")?.addEventListener("click", () => openTour(0));

$("#burger").addEventListener("click", () => {
  const nav = $("#nav");
  const open = nav.classList.toggle("open");
  $("#burger").setAttribute("aria-expanded", open ? "true" : "false");
});
$("#nav").addEventListener("click", (event) => {
  if (event.target.closest("a")) $("#nav").classList.remove("open");
});

$("#modal").addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("#modal").hidden) closeModal();
});

const header = $("#header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const sections = ["programs", "roadmap", "classroom", "mentors", "pricing"];
const links = $$("#nav a");
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === "#" + entry.target.id);
      });
    });
  }, { rootMargin: "-40% 0px -50% 0px" });
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });
}

const demoVideo = $("#demo-video");
const demoPlay = $("#demo-play");
if (demoVideo && demoPlay) {
  const startDemo = () => {
    demoVideo.controls = true;
    demoPlay.hidden = true;
    demoVideo.play();
  };
  demoPlay.addEventListener("click", startDemo);
  demoVideo.addEventListener("click", () => {
    if (demoVideo.paused) startDemo();
  });
}

paintLogin(localStorage.getItem("routivrex-name"));

const savedDemo = localStorage.getItem("routivrex-demo");
if (savedDemo) {
  try {
    const booking = JSON.parse(savedDemo);
    const select = $("#reserve select[name=track]");
    if (booking.track && [...select.options].some((o) => o.text === booking.track)) select.value = booking.track;
  } catch (err) {
    localStorage.removeItem("routivrex-demo");
  }
}

// Links from other pages can open a specific product tab, e.g. index.html?track=Reporting#programs
const requestedTrack = new URLSearchParams(location.search).get("track");
if (requestedTrack && $$(".pill").some((pill) => pill.dataset.track === requestedTrack)) setTrack(requestedTrack);

$$("[data-demo]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    goDemo(link.dataset.demo);
  });
});
