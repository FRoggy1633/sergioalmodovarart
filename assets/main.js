// Mobile navigation
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
}

// Artwork frames: show the image when the file exists, otherwise keep the neutral frame
document.querySelectorAll(".frame img").forEach((img) => {
  const frame = img.closest(".frame");
  const ready = () => frame.classList.add("has-image");
  const missing = () => img.remove();
  if (img.complete && img.naturalWidth > 0) ready();
  else if (img.complete) missing();
  else {
    img.addEventListener("load", ready, { once: true });
    img.addEventListener("error", missing, { once: true });
  }
});

// Lightbox for loaded images
const box = document.querySelector(".lightbox");
if (box) {
  const boxImg = box.querySelector("img");
  const boxCap = box.querySelector("p");
  document.addEventListener("click", (e) => {
    const frame = e.target.closest(".frame.has-image");
    if (!frame) return;
    const img = frame.querySelector("img");
    boxImg.src = img.currentSrc || img.src;
    boxImg.alt = img.alt;
    boxCap.innerHTML = frame.dataset.caption || "";
    box.showModal();
  });
  box.addEventListener("click", (e) => { if (e.target === box || e.target.matches("button")) box.close(); });
}

// Scroll reveal
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" })
  : null;
document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Print resume
document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => window.print()));

// Contact form (Netlify Forms, AJAX with inline validation)
const form = document.querySelector("form[name='contact']");
if (form) {
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type='submit']");
  const check = (field) => {
    const input = field.querySelector("input, textarea");
    const err = field.querySelector(".error");
    if (!input || !err) return true;
    let msg = "";
    if (input.validity.valueMissing) msg = "This field is required.";
    else if (input.validity.typeMismatch) msg = "Please enter a valid email address.";
    field.classList.toggle("invalid", Boolean(msg));
    err.textContent = msg;
    return !msg;
  };
  form.querySelectorAll(".field").forEach((f) => {
    const input = f.querySelector("input, textarea");
    if (input) input.addEventListener("blur", () => check(f));
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = [...form.querySelectorAll(".field")].map(check).every(Boolean);
    if (!ok) { form.querySelector(".invalid input, .invalid textarea")?.focus(); return; }
    button.disabled = true;
    button.textContent = "Sending…";
    status.className = "form-status";
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Thank you for reaching out. Your message has been sent, and I will reply as soon as possible.";
      status.className = "form-status ok";
    } catch {
      status.innerHTML = 'Something went wrong. Please try again, or email me directly at <a href="mailto:sergioalmodovar03@gmail.com">sergioalmodovar03@gmail.com</a>.';
      status.className = "form-status err";
    } finally {
      button.disabled = false;
      button.textContent = "Send message";
    }
  });
}
