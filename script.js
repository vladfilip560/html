// ========= Config =========
const BASE_URL = "https://rickandmortyapi.com/api";
const TOTAL_LOCATION_PAGES = 7; // per assignment

const PORTAL_COLORS = {
  "Planet": "#4CAF50",
  "Cluster": "#673AB7",
  "Space station": "#424242",
  "Microverse": "#00BCD4",
  "TV": "#c9b712",
  "Resort": "#3785fa",
  "Fantasy town": "#a947e6",
  "Dream": "#f097b5"
};

// ========= Entry Point =========
$(document).ready(initApp);

function initApp() {
  setFooterYear();
  setupFormHandlers();
  fetchAndPopulateOriginTypes();
  setupRandomLocationButton();
}

// ========= UI Setup =========
function setFooterYear() {
  $("#year").text(new Date().getFullYear());
}

function setupFormHandlers() {
  $("#regForm").on("submit", onFormSubmit);
}

function setupRandomLocationButton() {
  $("#randomBtn").on("click", onRandomLocationClick);
}

// ========= Origin Types =========
function fetchAndPopulateOriginTypes() {
  const typesSet = new Set();
  let completed = 0;

  for (let p = 1; p <= TOTAL_LOCATION_PAGES; p++) {
    $.ajax({ url: `${BASE_URL}/location/?page=${p}`, method: "GET" })
      .done(res => collectTypes(res, typesSet))
      .always(() => {
        completed++;
        if (completed === TOTAL_LOCATION_PAGES) {
          populateOriginSelect(typesSet);
        }
      });
  }
}

function collectTypes(res, typesSet) {
  (res?.results || []).forEach(loc => {
    if (loc.type && loc.type.trim()) typesSet.add(loc.type.trim());
  });
}

function populateOriginSelect(typesSet) {
  const $sel = $("#originType");
  Array.from(typesSet).sort().forEach(t => $sel.append(new Option(t, t)));
}

// ========= Form Submit & Validation =========
function onFormSubmit(e) {
  e.preventDefault();

  const $u = $("#username");
  const $e = $("#email");
  const $o = $("#originType");

  const isValid =
    validateUsername($u) &
    validateEmail($e) &
    validateOrigin($o); // bitwise AND keeps all validators running

  if (!isValid) return;

  showAppSections();
  paintPortal($o.val());
  setWelcome($u.val());
  loadCharacters();
}

function validateUsername($el) {
  const ok = /^(?=.*\d).{3,}$/.test(($el.val() || "").trim());
  return markValidity($el, "#err-username", ok, "At least 3 chars and include a digit.");
}

function validateEmail($el) {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(($el.val() || "").trim());
  return markValidity($el, "#err-email", ok, "Please enter a valid email address.");
}

function validateOrigin($el) {
  const ok = !!($el.val() && $el.val().trim());
  return markValidity($el, "#err-origin", ok, "Please choose one origin type.");
}

function markValidity($el, msgSel, ok, msg) {
  if (ok) {
    clearInvalid($el, msgSel);
  } else {
    setInvalid($el, msgSel, msg);
  }
  return ok ? 1 : 0; // so bitwise & works
}

function setInvalid($el, msgSel, message) {
  $el.addClass("invalid");
  $(msgSel).text(message);
}

function clearInvalid($el, msgSel) {
  $el.removeClass("invalid");
  $(msgSel).text("");
}

// ========= Post-Validation UI =========
function showAppSections() {
  $("#registration").attr("hidden", true);
  $("#leftImg, #rightImg").attr("hidden", true);
  $(".wrap").css("max-width", "960px");
  $("#portalSection, #characters, #randomLocation").removeAttr("hidden");
}

function paintPortal(type) {
  const color = PORTAL_COLORS[type] || "#555";
  $("#portal").css("background", color);
}

function setWelcome(usernameRaw) {
  $("#welcome").text(`Welcome, ${($.trim(usernameRaw))}!`);
}

// ========= Characters =========
function loadCharacters() {
  $.ajax({ url: `${BASE_URL}/character`, method: "GET" })
    .done(renderCharacters)
    .fail(() => $("#characterList").html("<li>Failed to load characters.</li>"));
}

function renderCharacters(res) {
  const $list = $("#characterList").empty();
  (res?.results || []).forEach(ch => {
    const $li = $(`
      <li>
        <div class="name">${escapeHtml(ch.name || "Unknown")}</div>
        <div class="meta">Species: ${escapeHtml(ch.species || "—")}</div>
        <div class="meta">Gender: ${escapeHtml(ch.gender || "—")}</div>
        <div class="meta">Origin: ${escapeHtml((ch.origin && ch.origin.name) || "—")}</div>
      </li>
    `);
    $list.append($li);
  });
}

// ========= Random Location =========
function onRandomLocationClick() {
  const page = randomIntInclusive(1, TOTAL_LOCATION_PAGES);
  $.ajax({ url: `${BASE_URL}/location/?page=${page}`, method: "GET" })
    .done(renderRandomLocation)
    .fail(() => $("#locationCard").text("Failed to fetch a random location."));
}

function renderRandomLocation(res) {
  const arr = res?.results || [];
  if (!arr.length) {
    $("#locationCard").text("No locations found.");
    return;
  }
  const item = arr[randomIntInclusive(0, arr.length - 1)];
  $("#locationCard").html(
    `<strong>${escapeHtml(item.name || "Unknown")}</strong><br/>
     <span class="muted">Dimension:</span> ${escapeHtml(item.dimension || "—")}`
  );
}

// ========= Utils =========
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[m]));
}

function randomIntInclusive(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
