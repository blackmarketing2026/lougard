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
    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector('[role="status"]');

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      status.textContent = "Ihre Anfrage wird gesendet …";
      try {
        var response = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        if (!response.ok || !(await response.json()).ok) throw new Error("Versand fehlgeschlagen");
        form.reset();
        status.textContent = "Vielen Dank. Ihre Anfrage wurde gesendet.";
        trackLeadEvent("lead_submit", { form: "lead-form" });
      } catch {
        status.textContent = "Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.";
      } finally {
        button.disabled = false;
      }
    });
  });
})();
