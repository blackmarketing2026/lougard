(function () {
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".nav-links");

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function trackLeadEvent(eventName, payload) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: eventName }, payload || {}));
  }

  document.querySelectorAll("a[href^='tel:']").forEach(function (link) {
    link.addEventListener("click", function () {
      trackLeadEvent("phone_click", { href: link.getAttribute("href") });
    });
  });

  document.querySelectorAll("a[href^='mailto:']").forEach(function (link) {
    link.addEventListener("click", function () {
      trackLeadEvent("email_click", { href: link.getAttribute("href") });
    });
  });

  document.querySelectorAll(".button").forEach(function (button) {
    button.addEventListener("click", function () {
      trackLeadEvent("cta_click", { label: button.textContent.trim() });
    });
  });

  document.querySelectorAll(".lead-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      trackLeadEvent("lead_submit", { form: "lead-form" });
      form.reset();
      alert("Danke. Die Anfrage wurde vorbereitet. TODO: Formularziel oder Backend anbinden.");
    });
  });
})();
