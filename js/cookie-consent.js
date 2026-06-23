(function () {
  var CONSENT_KEY = "lougard_cookie_consent";
  var CONSENT_VERSION = "1.0";

  var CATEGORIES = {
    necessary: {
      label: "Notwendig",
      description: "Erforderlich fuer Grundfunktionen der Website und die Speicherung der Cookie-Auswahl.",
      provider: "Lougard",
      duration: "Bis zum Widerruf oder Loeschen des Browserspeichers",
      required: true
    },
    statistics: {
      label: "Statistik",
      description: "Hilft zu verstehen, welche Inhalte genutzt werden. Wird erst nach Einwilligung geladen.",
      provider: "TODO: Anbieter eintragen",
      duration: "TODO: Speicherdauer eintragen",
      required: false
    },
    marketing: {
      label: "Marketing",
      description: "Ermoeglicht Marketing- und Retargeting-Funktionen. Wird erst nach Einwilligung geladen.",
      provider: "TODO: Anbieter eintragen",
      duration: "TODO: Speicherdauer eintragen",
      required: false
    }
  };

  function getStoredConsent() {
    try {
      var stored = JSON.parse(localStorage.getItem(CONSENT_KEY));
      if (stored && stored.version === CONSENT_VERSION) {
        return stored;
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  function saveConsent(categories) {
    var consent = {
      version: CONSENT_VERSION,
      timestamp: new Date().toISOString(),
      categories: {
        necessary: true,
        statistics: Boolean(categories.statistics),
        marketing: Boolean(categories.marketing)
      }
    };

    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    document.dispatchEvent(new CustomEvent("cookieConsentChanged", { detail: consent.categories }));
    return consent;
  }

  function hasCategory(name) {
    var stored = getStoredConsent();
    return Boolean(stored && stored.categories && stored.categories[name]);
  }

  function buildCategory(key, category) {
    var id = "cookie-" + key;
    var checked = category.required ? " checked disabled" : "";
    return [
      '<label class="cookie-category" for="' + id + '">',
      '<input id="' + id + '" name="' + key + '" type="checkbox"' + checked + '>',
      "<span>",
      "<strong>" + category.label + "</strong>",
      "<small>" + category.description + "<br>Anbieter: " + category.provider + " | Dauer: " + category.duration + "</small>",
      "</span>",
      "</label>"
    ].join("");
  }

  function createBanner() {
    var banner = document.createElement("section");
    banner.className = "cookie-banner";
    banner.setAttribute("aria-label", "Cookie-Einstellungen");
    banner.innerHTML = [
      "<h2>Cookie-Einstellungen</h2>",
      '<p>Wir nutzen notwendige Cookies. Statistik und Marketing werden nur nach deiner Einwilligung aktiviert. Details findest du in der <a href="/datenschutz/">Datenschutzerklaerung</a>.</p>',
      buildCategory("necessary", CATEGORIES.necessary),
      buildCategory("statistics", CATEGORIES.statistics),
      buildCategory("marketing", CATEGORIES.marketing),
      '<div class="cookie-actions">',
      '<button class="button button-secondary" type="button" data-cookie-action="reject">Alle ablehnen</button>',
      '<button class="button button-primary" type="button" data-cookie-action="accept">Alle akzeptieren</button>',
      "</div>",
      '<div class="cookie-secondary-actions">',
      '<button class="button button-secondary" type="button" data-cookie-action="save">Auswahl speichern</button>',
      "</div>"
    ].join("");
    document.body.appendChild(banner);
    return banner;
  }

  function showBanner() {
    var banner = document.querySelector(".cookie-banner") || createBanner();
    banner.hidden = false;

    banner.querySelector('[data-cookie-action="reject"]').addEventListener("click", function () {
      saveConsent({ statistics: false, marketing: false });
      banner.hidden = true;
    });

    banner.querySelector('[data-cookie-action="accept"]').addEventListener("click", function () {
      saveConsent({ statistics: true, marketing: true });
      banner.hidden = true;
    });

    banner.querySelector('[data-cookie-action="save"]').addEventListener("click", function () {
      saveConsent({
        statistics: banner.querySelector("#cookie-statistics").checked,
        marketing: banner.querySelector("#cookie-marketing").checked
      });
      banner.hidden = true;
    });
  }

  window.CookieConsent = {
    categories: CATEGORIES,
    getConsent: getStoredConsent,
    hasCategory: hasCategory,
    showSettings: showBanner
  };

  document.addEventListener("DOMContentLoaded", function () {
    var revoke = document.getElementById("cb-revoke");
    if (revoke) {
      revoke.addEventListener("click", function (event) {
        event.preventDefault();
        showBanner();
      });
    }

    if (!getStoredConsent()) {
      showBanner();
    } else {
      document.dispatchEvent(new CustomEvent("cookieConsentChanged", { detail: getStoredConsent().categories }));
    }
  });
})();
