/* Navigation (header scroll state, mobile drawer, dropdowns) lives in js/nav.js */

/* ---------- Cursor reactive orb light + click shockwave (desktop only) ---------- */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (isFinePointer && !prefersReducedMotion) {
  const orb = document.createElement('div');
  orb.className = 'cursor-orb';
  document.body.appendChild(orb);

  let targetX = window.innerWidth / 2, targetY = window.innerHeight / 2;
  let orbX = targetX, orbY = targetY;
  let orbActive = false;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!orbActive) { orb.classList.add('active'); orbActive = true; }
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    orb.classList.remove('active');
    orbActive = false;
  });

  function animateOrb() {
    orbX += (targetX - orbX) * 0.12;
    orbY += (targetY - orbY) * 0.12;
    orb.style.transform = `translate(${orbX}px, ${orbY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateOrb);
  }
  requestAnimationFrame(animateOrb);

  document.addEventListener('click', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 480);
  });
}

/* ---------- Counter animation (stat numbers) ---------- */
const counterEls = document.querySelectorAll('.counter[data-target]');
if (counterEls.length) {
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      counterIO.unobserve(el);
      const target = parseFloat(el.getAttribute('data-target')) || 0;
      const prefix = el.getAttribute('data-prefix') || '';
      const suffix = el.getAttribute('data-suffix') || '';
      if (prefersReducedMotion) {
        el.textContent = prefix + target + suffix;
        return;
      }
      const duration = 900;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  counterEls.forEach(el => counterIO.observe(el));
}

/* ---------- Scroll reveal ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

/* ---------- Footer year ---------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- WhatsApp consultation form (only present on Start Your Journey page) ---------- */
const WHATSAPP_NUMBER = "917837897701"; // configure destination number here (with country code, no + or spaces)
/* Lead saving (Google Sheet + email to rakesh8972@gmail.com) lives in js/lead.js - paste the Web App URL there. */

const consultForm = document.getElementById('consultForm');
if (consultForm) {
  const formStatus = document.getElementById('formStatus');

  /* Pre-fill from URL params set by "Choose This Package" / service CTA links,
     e.g. start-your-journey.html?service=Complete%20Growth%20%28All-in-One%29&package=Complete%20Growth%20%28All-in-One%29#consultation */
  let prefilledPackage = '';
  try {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('service');
    const packageParam = params.get('package');
    if (serviceParam) {
      const serviceSelect = document.getElementById('service');
      const match = Array.from(serviceSelect.options).find(
        opt => opt.text.trim().toLowerCase() === serviceParam.trim().toLowerCase()
      );
      if (match) serviceSelect.value = match.value;
    }
    if (packageParam) {
      prefilledPackage = packageParam;
      const messageBox = document.getElementById('message');
      if (messageBox && !messageBox.value) {
        messageBox.value = `I'm interested in the ${packageParam} package. `;
      }
    }
  } catch (err) { /* URLSearchParams unsupported or malformed — skip pre-fill silently */ }

  consultForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const whatsappNumber = document.getElementById('whatsappNumber').value.trim();
    const email = document.getElementById('email').value.trim();
    const service = document.getElementById('service').value;
    const prefDate = document.getElementById('prefDate').value;
    const prefTime = document.getElementById('prefTime').value;
    const message = document.getElementById('message').value.trim();

    if (!fullName || !whatsappNumber || !service || !message) {
      formStatus.textContent = "Please fill in all required fields.";
      formStatus.style.color = "#c0392b";
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailPattern.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      formStatus.style.color = "#c0392b";
      return;
    }

    const waMessage =
`📩 NEW CONSULTATION REQUEST

Name: ${fullName}
WhatsApp: ${whatsappNumber}
${email ? 'Email: ' + email + '\n' : ''}Service: ${service}${prefilledPackage ? `
Package Interested In: ${prefilledPackage}` : ''}
${(prefDate || prefTime) ? 'Preferred: ' + prefDate + ' ' + prefTime + '\n' : ''}
Requirement:
${message}

Source: RK Vridhi Digital Website`;

    /* Save lead to Google Sheet + email (js/lead.js: saved locally first, retried until sent; WhatsApp flow never blocked) */
    const honeypot = consultForm.querySelector('[name="website_hp"]');
    if (typeof window.RKV_sendLead === 'function' && !(honeypot && honeypot.value)) {
      try {
        window.RKV_sendLead({
          name: fullName, whatsapp: whatsappNumber, email: email, service: service,
          package: prefilledPackage, date: prefDate, time: prefTime, message: message, contact_method: 'consultation_form'
        });
      } catch (err) { /* ignore - WhatsApp still opens */ }
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'generate_lead', service_name: service, contact_method: 'whatsapp_form' });

    const encodedMessage = encodeURIComponent(waMessage);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    formStatus.textContent = "Opening WhatsApp with your details…";
    formStatus.style.color = "#22A06B";

    const newWindow = window.open(waUrl, '_blank');
    if (!newWindow) {
      formStatus.innerHTML = `WhatsApp couldn't open automatically. <a href="${waUrl}" target="_blank" style="color:#3B82F6;text-decoration:underline;">Tap here to continue on WhatsApp</a>.`;
    } else {
      consultForm.reset();
    }
  });
}
