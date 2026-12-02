// consent.js – runs BEFORE GTM. First everything is red, then the banner asks.
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }

// 1) DEFAULT: everything red until the visitor decides
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});

// 2) Did the visitor already choose on an earlier page?
var choice = localStorage.getItem('demo_consent');   // "all", "none" or nothing
if (choice === 'all') grantAll();

// UPDATE: everything green
function grantAll() {
  gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted'
  });
}

// 3) The banner – only if nothing was chosen yet
document.addEventListener('DOMContentLoaded', function () {
  if (choice) return;
  var bar = document.createElement('div');
  bar.id = 'consent-banner';
  bar.innerHTML =
    '<p>Wir verwenden Cookies für Statistik und Werbung.</p>' +
    '<button class="btn" id="consent-accept">Alle akzeptieren</button> ' +
    '<button class="btn secondary" id="consent-reject">Nur notwendige</button>';
  document.body.appendChild(bar);

  document.getElementById('consent-accept').onclick = function () {
    localStorage.setItem('demo_consent', 'all');
    grantAll();
    dataLayer.push({ event: 'consent_granted' });
    bar.remove();
  };
  document.getElementById('consent-reject').onclick = function () {
    localStorage.setItem('demo_consent', 'none');
    bar.remove();
  };
});