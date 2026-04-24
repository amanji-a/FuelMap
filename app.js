// ── State
let map, geojsonLayer, stateLayer, userMarker, cityMarkersLayer = null;
let currentFuel = "regular", currentCurrency = "USD", userCountry = null, searchDebounce = null;

// Zoom thresholds
const ZOOM_CITY    = 5;  // >= 5 → city pins appear, state borders appear
const ZOOM_STATE   = 7;  // >= 7 → clicks resolve to state/city, state borders thicken
const ZOOM_COUNTRY = 4;  // < 5  → country-only view

// ── Init
function initMap() {
  map = L.map("map", { center: [20, 0], zoom: 2, minZoom: 2, maxZoom: 14, zoomControl: true });

  // Base dark tiles
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png", {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
    subdomains: "abcd", maxZoom: 19
  }).addTo(map);

  // Graticule (lat/lon grid lines)
  drawGraticule();

  // Label layer on top of everything
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png", {
    subdomains: "abcd", maxZoom: 19, opacity: 0.85, zIndex: 500
  }).addTo(map);

  loadWorldGeoJSON();
  loadStateGeoJSON();

  document.getElementById("lastUpdated").textContent = "Apr 2026";
  map.on("zoomend", onZoomChange);
  updateZoomBadge(map.getZoom());
}

// ── Graticule
function drawGraticule() {
  for (let lat = -60; lat <= 60; lat += 30) {
    L.polyline([[lat, -180], [lat, 180]], {
      color: "rgba(255,255,255,0.055)", weight: 0.7, dashArray: "4 7", interactive: false
    }).addTo(map);
  }
  for (let lng = -150; lng <= 180; lng += 30) {
    L.polyline([[-90, lng], [90, lng]], {
      color: "rgba(255,255,255,0.055)", weight: 0.7, dashArray: "4 7", interactive: false
    }).addTo(map);
  }
  // Equator
  L.polyline([[0, -180], [0, 180]], {
    color: "rgba(255,255,255,0.18)", weight: 1.2, dashArray: "6 5", interactive: false
  }).addTo(map);
  // Prime meridian
  L.polyline([[-90, 0], [90, 0]], {
    color: "rgba(255,255,255,0.12)", weight: 1, dashArray: "6 5", interactive: false
  }).addTo(map);
  // Tropics of Cancer / Capricorn
  [23.5, -23.5].forEach(lat => {
    L.polyline([[lat, -180], [lat, 180]], {
      color: "rgba(253,174,97,0.15)", weight: 0.9, dashArray: "3 9", interactive: false
    }).addTo(map);
  });
  // Arctic / Antarctic circles
  [66.5, -66.5].forEach(lat => {
    L.polyline([[lat, -180], [lat, 180]], {
      color: "rgba(120,180,255,0.10)", weight: 0.7, dashArray: "2 10", interactive: false
    }).addTo(map);
  });
}

// ── Zoom
function onZoomChange() {
  const z = map.getZoom();
  updateZoomBadge(z);
  updateCityMarkers(z);
  updateStateBorders(z);
  updateCountryBorders(z);
}

function updateZoomBadge(z) {
  const b = document.getElementById("zoomBadge");
  if (z < ZOOM_CITY)       b.textContent = "🌍 Country view — hover to see prices";
  else if (z < ZOOM_STATE) b.textContent = "📍 City & state borders visible — zoom in to click state detail";
  else                     b.textContent = "🗺 State / City view — click anywhere for local prices";
}

// ── Country border weight scales with zoom
function updateCountryBorders(z) {
  if (!geojsonLayer) return;
  const weight = z <= 3 ? 0.5 : z <= 5 ? 0.9 : z <= 7 ? 1.4 : 1.8;
  geojsonLayer.setStyle(f => ({
    ...styleFeature(f),
    weight,
  }));
}

// ── State border layer — loads once, shown/hidden by zoom
function updateStateBorders(z) {
  if (!stateLayer) return;
  if (z >= ZOOM_CITY) {
    stateLayer.addTo(map);
    stateLayer.setStyle(stateStyleForZoom(z));
  } else {
    map.removeLayer(stateLayer);
  }
}

// ── Load country GeoJSON
async function loadWorldGeoJSON() {
  try {
    const res = await fetch("https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson");
    renderGeoJSON(await res.json());
  } catch(e) {
    L.popup().setLatLng([20,0]).setContent("<b>Map data failed to load.</b>").openOn(map);
  }
}

// ── Load state/province GeoJSON (Natural Earth admin-1)
async function loadStateGeoJSON() {
  try {
    const res = await fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson");
    const data = await res.json();

    stateLayer = L.geoJSON(data, {
      style: stateStyleDefault(),
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        // Natural Earth uses 'name' for the state/province name
        const stateName = props.name || props.NAME || "";
        const countryName = getCountryName(props.admin || props.ADMIN || props.sovereignt || "");

        layer.on({
          mouseover: e => {
            if (map.getZoom() < ZOOM_CITY) return;
            // Highlight the hovered state polygon
            e.target.setStyle({
              color: "#7ec8f5",
              weight: 2,
              opacity: 1,
              fillColor: "#a0c4e8",
              fillOpacity: 0.12,
              dashArray: null,
            });
            e.target.bringToFront();
            showStateHoverTooltip(e, stateName, countryName);
          },
          mousemove: e => moveHoverTooltip(e),
          mouseout: e => {
            // Reset to current zoom-appropriate style
            const z = map.getZoom();
            e.target.setStyle(stateStyleForZoom(z));
            hideHoverTooltip();
          },
          click: e => {
            if (map.getZoom() < ZOOM_STATE) return; // let country layer handle at low zoom
            const sd = STATE_DATA[stateName];
            if (sd) showStatePricePanel(stateName, sd, countryName);
            else if (countryName) showPricePanel(countryName, getCountryData(countryName), "country");
          },
        });
      },
    });

    updateStateBorders(map.getZoom());
  } catch(e) {
    console.warn("State borders failed to load:", e);
  }
}

function stateStyleDefault() {
  return {
    color: "#a0c4e8",
    weight: 0.9,
    opacity: 0.55,
    fillOpacity: 0,
    dashArray: "3 4",
  };
}

function stateStyleForZoom(z) {
  return {
    color: "#a0c4e8",
    weight: z < ZOOM_STATE ? 0.9 : 1.5,
    opacity: z < ZOOM_STATE ? 0.55 : 0.85,
    fillOpacity: 0,
    dashArray: z < ZOOM_STATE ? "3 4" : null,
  };
}

// ── State hover tooltip — shows state-specific price if available, else country
function showStateHoverTooltip(e, stateName, countryName) {
  const sym = CURRENCY_RATES[currentCurrency].symbol;
  const fuelLabel = { regular: "Regular", premium: "Premium", diesel: "Diesel" }[currentFuel];
  const tt = document.getElementById("hoverTooltip");

  const sd = STATE_DATA[stateName];
  if (sd) {
    // We have state-level data
    const statePrice = convertPrice(sd.price[currentFuel]);
    const stateColor = priceToColor(sd.price[currentFuel]);
    const countryD   = getCountryData(countryName || sd.country);
    const countryPrice = convertPrice(countryD.price[currentFuel]);
    const diff = statePrice - countryPrice;
    const diffSign  = diff >= 0 ? "+" : "−";
    const diffColor = diff > 0 ? "#f85149" : "#34d058";

    // Mini city comparison rows
    const cityRows = Object.entries(sd.compare || {}).slice(0, 3).map(([city, p]) => {
      const raw = parseFloat(p.replace("$", ""));
      return `<div class="ht-compare-row">
        <span class="ht-compare-city">${city}</span>
        <span class="ht-compare-price" style="color:${priceToColor(raw)}">${sym}${convertPrice(raw).toFixed(2)}</span>
      </div>`;
    }).join("");

    tt.innerHTML = `
      <div class="ht-state-header">
        <div class="ht-name">🗺 ${stateName}</div>
        <span class="ht-country-tag">${countryName || sd.country}</span>
      </div>
      <div class="ht-price" style="color:${stateColor}">${sym}${statePrice.toFixed(2)}</div>
      <div class="ht-label">${fuelLabel} per gallon · <span style="color:${diffColor};font-weight:600">${diffSign}${sym}${Math.abs(diff).toFixed(2)} vs national</span></div>
      ${cityRows ? `<div class="ht-compare-list">${cityRows}</div>` : ""}
      <div class="ht-hint">Click for full breakdown →</div>
    `;
  } else {
    // Fall back to country-level data with a note
    const countryD = getCountryData(countryName);
    const price = convertPrice(countryD.price[currentFuel]);
    const color = priceToColor(countryD.price[currentFuel]);
    tt.innerHTML = `
      <div class="ht-state-header">
        <div class="ht-name">🗺 ${stateName || "Region"}</div>
        <span class="ht-country-tag">${countryName}</span>
      </div>
      <div class="ht-price" style="color:${color}">${sym}${price.toFixed(2)}</div>
      <div class="ht-label">${fuelLabel} per gallon · national avg</div>
      <div class="ht-hint">Hover a country for full breakdown →</div>
    `;
  }

  tt.classList.remove("hidden");
  moveHoverTooltip(e);
}

function renderGeoJSON(data) {
  geojsonLayer = L.geoJSON(data, {
    style: f => styleFeature(f),
    onEachFeature: (feature, layer) => {
      const name = getCountryName(feature.properties.ADMIN || feature.properties.name);
      layer.on({
        mouseover: e => { highlightFeature(e); showHoverTooltip(e, name); },
        mousemove: e => moveHoverTooltip(e),
        mouseout:  e => { resetHighlight(e); hideHoverTooltip(); },
        click:     e => handleCountryClick(name, getCountryData(name), e),
      });
    }
  }).addTo(map);
}

// ── Hover tooltip
function showHoverTooltip(e, countryName) {
  const d = getCountryData(countryName);
  const sym = CURRENCY_RATES[currentCurrency].symbol;
  const price = convertPrice(d.price[currentFuel]);
  const color = priceToColor(d.price[currentFuel]);
  const fuelLabel = { regular: "Regular", premium: "Premium", diesel: "Diesel" }[currentFuel];

  const barsHTML = Object.values(d.breakdown).slice(0, 4).map(item => {
    const pct = Math.max(0, item.pct);
    return `<div class="ht-bar-row">
      <span style="width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${item.label.split(" ")[0]}</span>
      <div class="ht-bar-track"><div class="ht-bar-fill" style="width:${pct}%;background:${item.color}"></div></div>
      <span class="ht-bar-val">${pct}%</span>
    </div>`;
  }).join("");

  const tt = document.getElementById("hoverTooltip");
  tt.innerHTML = `
    <div class="ht-name">${getFlagEmoji(countryName)} ${countryName}</div>
    <div class="ht-price" style="color:${color}">${sym}${price.toFixed(2)}</div>
    <div class="ht-label">${fuelLabel} per gallon · ${currentCurrency}</div>
    <div class="ht-bars">${barsHTML}</div>
    <div class="ht-hint">Click for full breakdown →</div>
  `;
  tt.classList.remove("hidden");
  moveHoverTooltip(e);
}

function moveHoverTooltip(e) {
  const tt = document.getElementById("hoverTooltip");
  const x = e.originalEvent.clientX, y = e.originalEvent.clientY;
  const w = tt.offsetWidth, h = tt.offsetHeight;
  const vw = window.innerWidth, vh = window.innerHeight;
  let left = x + 16, top = y - 10;
  if (left + w > vw - 10) left = x - w - 16;
  if (top + h > vh - 10) top = vh - h - 10;
  tt.style.left = left + "px";
  tt.style.top  = top  + "px";
}

function hideHoverTooltip() {
  document.getElementById("hoverTooltip").classList.add("hidden");
}

// ── Country click — at zoom >= ZOOM_STATE, resolve to state/city; else country panel
function handleCountryClick(name, d, e) {
  if (map.getZoom() >= ZOOM_STATE) reverseGeocodeClick(e.latlng.lat, e.latlng.lng, name);
  else showPricePanel(name, d, "country");
}

async function reverseGeocodeClick(lat, lng, fallback) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=10`);
    const data = await res.json();
    const addr = data.address || {};
    const state   = addr.state || addr.province || addr.region;
    const city    = addr.city || addr.town || addr.village;
    const country = getCountryName(addr.country || fallback);
    if (state && STATE_DATA[state]) showStatePricePanel(state, STATE_DATA[state], country);
    else if (city && CITY_DATA[city]) showCityPricePanel(city, CITY_DATA[city]);
    else showPricePanel(country, getCountryData(country), "country");
  } catch(e) { showPricePanel(fallback, getCountryData(fallback), "country"); }
}

// ── City markers — visible from zoom 5, scale up at zoom 8+
function updateCityMarkers(z) {
  if (z >= ZOOM_CITY) {
    if (!cityMarkersLayer) buildCityMarkers();
    cityMarkersLayer.addTo(map);
  } else {
    if (cityMarkersLayer) map.removeLayer(cityMarkersLayer);
  }
}

function buildCityMarkers() {
  cityMarkersLayer = L.layerGroup();
  Object.entries(CITY_DATA).forEach(([city, cd]) => {
    const price = convertPrice(cd.price[currentFuel]);
    const sym = CURRENCY_RATES[currentCurrency].symbol;
    const color = priceToColor(cd.price[currentFuel]);
    const z = map.getZoom();
    const pinClass = z >= 8 ? "city-pin city-pin-lg" : "city-pin";
    const icon = L.divIcon({
      className: "",
      html: `<div class="${pinClass}" style="background:${color}">${sym}${price.toFixed(2)}</div>`,
      iconAnchor: [28, 10],
    });
    const marker = L.marker([cd.lat, cd.lng], { icon });
    marker.on("mouseover", e => {
      const tt = document.getElementById("hoverTooltip");
      tt.innerHTML = `<div class="ht-name">📍 ${city}</div><div class="ht-price" style="color:${color}">${sym}${price.toFixed(2)}</div><div class="ht-label">${cd.state ? cd.state + " · " : ""}${cd.country}</div><div class="ht-hint">Click for full breakdown →</div>`;
      tt.classList.remove("hidden");
      moveHoverTooltip(e);
    });
    marker.on("mousemove", e => moveHoverTooltip(e));
    marker.on("mouseout", () => hideHoverTooltip());
    marker.on("click", () => {
      const sd = STATE_DATA[cd.state];
      if (sd) showStatePricePanel(cd.state, sd, cd.country, city, cd);
      else showCityPricePanel(city, cd);
    });
    cityMarkersLayer.addLayer(marker);
  });
}

function refreshCityMarkers() {
  if (cityMarkersLayer) { map.removeLayer(cityMarkersLayer); cityMarkersLayer = null; }
  updateCityMarkers(map.getZoom());
}

// ── Styling — color scale calibrated to real-world price distribution
// Global range: ~$0.02 (Venezuela) to ~$9.10 (Norway)
// Most countries cluster $2.50–$5.50, so buckets are tighter there
function priceToColor(p) {
  if (p < 0.50) return "#4a0080"; // ultra-subsidized (Venezuela, Iran, Libya)
  if (p < 1.50) return "#1a6b2e"; // heavily subsidized (Saudi, Nigeria)
  if (p < 2.50) return "#2d9e4f"; // low (Russia, UAE, Mexico)
  if (p < 3.25) return "#8fce6a"; // below average (US South, Argentina)
  if (p < 3.75) return "#d4e87a"; // near average (US national avg ~$3.18)
  if (p < 4.50) return "#f5c842"; // above average (Canada, China, India)
  if (p < 5.50) return "#f08030"; // high (Australia, Japan, South Korea)
  if (p < 7.00) return "#d94020"; // very high (UK, Germany, France)
  return "#8b0000";               // extreme (Norway $8.90+)
}

function styleFeature(feature) {
  const name = getCountryName(feature.properties.ADMIN || feature.properties.name);
  const price = getCountryData(name).price[currentFuel];
  const z = map ? map.getZoom() : 2;
  const weight = z <= 3 ? 0.5 : z <= 5 ? 0.9 : z <= 7 ? 1.4 : 1.8;
  return {
    fillColor: priceToColor(price),
    fillOpacity: 0.72,
    color: "#2a3f5a",   // visible blue-grey country border
    weight,
  };
}

function highlightFeature(e) {
  e.target.setStyle({ weight: 2.2, color: "#4d9fff", fillOpacity: 0.88 });
  e.target.bringToFront();
  // Keep state layer on top of highlight
  if (stateLayer && map.hasLayer(stateLayer)) stateLayer.bringToFront();
}

function resetHighlight(e) { geojsonLayer.resetStyle(e.target); }

// ── Definition links for each breakdown term
const TERM_LINKS = {
  "Crude Oil":        "https://www.eia.gov/energyexplained/oil-and-petroleum-products/",
  "Refining":         "https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php",
  "Distribution":     "https://www.eia.gov/energyexplained/oil-and-petroleum-products/where-our-oil-comes-from.php",
  "Federal":          "https://www.fhwa.dot.gov/policyinformation/motorfuelhwy/mfhwy.cfm",
  "State Tax":        "https://taxfoundation.org/data/all/state/state-gas-tax/",
  "Fuel Duty":        "https://www.gov.uk/guidance/fuel-duty",
  "VAT":              "https://en.wikipedia.org/wiki/Value-added_tax",
  "Carbon":           "https://www.worldbank.org/en/programs/pricing-carbon",
  "Excise":           "https://www.investopedia.com/terms/e/excisetax.asp",
  "Import Tariffs":   "https://www.wto.org/english/thewto_e/whatis_e/tif_e/agrm2_e.htm",
  "Tariffs":          "https://www.wto.org/english/thewto_e/whatis_e/tif_e/agrm2_e.htm",
  "Subsidy":          "https://www.imf.org/en/Topics/climate-change/energy-subsidies",
  "TICPE":            "https://www.douane.gouv.fr/articles/a13095-la-taxe-interieure-de-consommation-sur-les-produits-energetiques-ticpe",
  "Energy Tax":       "https://taxation-customs.ec.europa.eu/taxation/energy-taxation_en",
  "Consumption Tax":  "https://www.investopedia.com/terms/c/consumption-tax.asp",
  "Gasoline Tax":     "https://www.eia.gov/energyexplained/gasoline/factors-affecting-gasoline-prices.php",
  "Road":             "https://en.wikipedia.org/wiki/Road_tax",
  "IEPS":             "https://www.sat.gob.mx/consulta/43807/conoce-el-impuesto-especial-sobre-produccion-y-servicios",
  "CIDE":             "https://en.wikipedia.org/wiki/CIDE_(Brazil)",
  "ICMS":             "https://en.wikipedia.org/wiki/ICMS",
};

function getLinkForLabel(label) {
  for (const [key, url] of Object.entries(TERM_LINKS)) {
    if (label.includes(key)) return url;
  }
  return null;
}

// ── Panel builders
function buildBreakdownHTML(breakdown, price, sym) {
  return Object.values(breakdown).map(item => {
    const pct = Math.max(0, item.pct);
    const amt = (price * item.pct / 100);
    const sign = item.pct < 0 ? "−" : "+";
    const url = getLinkForLabel(item.label);
    const nameHTML = url
      ? `<a class="breakdown-link" href="${url}" target="_blank" rel="noopener">${item.label}</a>`
      : `<span class="breakdown-name">${item.label}</span>`;
    return `<div class="breakdown-item">
      <div class="breakdown-row">
        ${nameHTML}
        <span class="breakdown-amt">${sign}${sym}${Math.abs(amt).toFixed(2)} · ${item.pct}%</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${item.color}"></div></div>
    </div>`;
  }).join("");
}

function buildCompareGrid(compare, sym) {
  if (!compare || !Object.keys(compare).length) return "";
  const cards = Object.entries(compare).map(([place, p]) => {
    const raw = parseFloat(p.replace("$",""));
    const color = priceToColor(raw);
    return `<div class="compare-card">
      <div class="compare-card-name">${place}</div>
      <div class="compare-card-price" style="color:${color}">${p}</div>
    </div>`;
  }).join("");
  return `<div class="section-label">Regional prices</div><div class="compare-grid">${cards}</div>`;
}

function diffBadge(diff, sym) {
  if (Math.abs(diff) < 0.02) return `<span class="price-hero-diff diff-same">≈ national avg</span>`;
  const sign = diff > 0 ? "+" : "−";
  const cls  = diff > 0 ? "diff-up" : "diff-down";
  return `<span class="price-hero-diff ${cls}">${sign}${sym}${Math.abs(diff).toFixed(2)} vs avg</span>`;
}

function showPricePanel(name, d, level) {
  const sym = CURRENCY_RATES[currentCurrency].symbol;
  const price = convertPrice(d.price[currentFuel]);
  const fuelLabel = { regular: "Regular Unleaded", premium: "Premium", diesel: "Diesel" }[currentFuel];
  const badge = `<span class="level-badge country">Country</span>`;
  const historyLink = `<a class="panel-history-link" href="history.html?country=${encodeURIComponent(name)}" title="View price history">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
    History
  </a>`;

  document.getElementById("panelTitle").innerHTML = `
    <div class="panel-flag-name">${getFlagEmoji(name)} ${name} ${badge} ${historyLink}</div>
    <div class="panel-sub">${d.region} · ${fuelLabel}</div>`;

  document.getElementById("panelContent").innerHTML = `
    <div class="price-hero">
      <div class="price-hero-left">
        <div class="price-hero-amount" style="color:${priceToColor(d.price[currentFuel])}">${sym}${price.toFixed(2)}</div>
        <div class="price-hero-label">per gallon · ${currentCurrency}</div>
      </div>
    </div>
    <div class="section-label">Price breakdown</div>
    ${buildBreakdownHTML(d.breakdown, price, sym)}
    ${buildCompareGrid(d.compare, sym)}
    <div class="panel-note-box">${d.note}</div>`;

  document.getElementById("pricePanel").classList.remove("hidden");
  if (name === userCountry) document.getElementById("yourArea").textContent = `${sym}${price.toFixed(2)}`;
}

function showStatePricePanel(stateName, sd, countryName, cityName, cityData) {
  const sym = CURRENCY_RATES[currentCurrency].symbol;
  const countryD = getCountryData(countryName);
  const statePrice = convertPrice(sd.price[currentFuel]);
  const countryPrice = convertPrice(countryD.price[currentFuel]);
  const diff = statePrice - countryPrice;
  const fuelLabel = { regular: "Regular Unleaded", premium: "Premium", diesel: "Diesel" }[currentFuel];

  let cityHTML = "";
  if (cityName && cityData) {
    const cp = convertPrice(cityData.price[currentFuel]);
    cityHTML = `<div class="city-highlight">
      <span class="city-highlight-label">📍 ${cityName}</span>
      <span class="city-highlight-price" style="color:${priceToColor(cityData.price[currentFuel])}">${sym}${cp.toFixed(2)}/gal</span>
    </div>`;
  }

  document.getElementById("panelTitle").innerHTML = `
    <div class="panel-flag-name">🗺 ${stateName} <span class="level-badge state">State</span></div>
    <div class="panel-sub">${countryName} · ${fuelLabel}</div>`;

  document.getElementById("panelContent").innerHTML = `
    ${cityHTML}
    <div class="price-hero">
      <div class="price-hero-left">
        <div class="price-hero-amount" style="color:${priceToColor(sd.price[currentFuel])}">${sym}${statePrice.toFixed(2)}</div>
        <div class="price-hero-label">state avg per gallon</div>
      </div>
      ${diffBadge(diff, sym)}
    </div>
    <div class="section-label">National breakdown · ${countryName}</div>
    ${buildBreakdownHTML(countryD.breakdown, statePrice, sym)}
    ${buildCompareGrid(sd.compare, sym)}
    <div class="panel-note-box">${sd.note}</div>`;

  document.getElementById("pricePanel").classList.remove("hidden");
}

function showCityPricePanel(cityName, cd) {
  const sym = CURRENCY_RATES[currentCurrency].symbol;
  const price = convertPrice(cd.price[currentFuel]);
  const countryD = getCountryData(cd.country);
  const diff = price - convertPrice(countryD.price[currentFuel]);
  const fuelLabel = { regular: "Regular Unleaded", premium: "Premium", diesel: "Diesel" }[currentFuel];

  document.getElementById("panelTitle").innerHTML = `
    <div class="panel-flag-name">📍 ${cityName} <span class="level-badge city">City</span></div>
    <div class="panel-sub">${cd.state ? cd.state + " · " : ""}${cd.country} · ${fuelLabel}</div>`;

  document.getElementById("panelContent").innerHTML = `
    <div class="price-hero">
      <div class="price-hero-left">
        <div class="price-hero-amount" style="color:${priceToColor(cd.price[currentFuel])}">${sym}${price.toFixed(2)}</div>
        <div class="price-hero-label">per gallon · ${currentCurrency}</div>
      </div>
      ${diffBadge(diff, sym)}
    </div>
    <div class="section-label">National breakdown · ${cd.country}</div>
    ${buildBreakdownHTML(countryD.breakdown, price, sym)}
    <div class="panel-note-box">${countryD.note}</div>`;

  document.getElementById("pricePanel").classList.remove("hidden");
}

// ── Helpers
function getCountryName(raw) { return COUNTRY_ALIASES[raw] || raw; }
function getCountryData(name) { return GAS_DATA[name] || GAS_DATA["DEFAULT"]; }
function convertPrice(p) { return p * CURRENCY_RATES[currentCurrency].rate; }

function getFlagEmoji(n) {
  const f = { "United States":"🇺🇸","Canada":"🇨🇦","Mexico":"🇲🇽","United Kingdom":"🇬🇧","Germany":"🇩🇪","France":"🇫🇷","Norway":"🇳🇴","Russia":"🇷🇺","Saudi Arabia":"🇸🇦","Iran":"🇮🇷","UAE":"🇦🇪","China":"🇨🇳","Japan":"🇯🇵","India":"🇮🇳","South Korea":"🇰🇷","Brazil":"🇧🇷","Venezuela":"🇻🇪","Argentina":"🇦🇷","Nigeria":"🇳🇬","South Africa":"🇿🇦","Libya":"🇱🇾","Australia":"🇦🇺" };
  return f[n] || "🌍";
}

// ── Location
function requestLocation() {
  if (!navigator.geolocation) { alert("Geolocation not supported."); return; }
  navigator.geolocation.getCurrentPosition(
    pos => placeUserOnMap(pos.coords.latitude, pos.coords.longitude),
    () => { document.getElementById("yourArea").textContent = "Denied"; },
    { timeout: 10000 }
  );
}

function placeUserOnMap(lat, lng) {
  if (userMarker) map.removeLayer(userMarker);
  userMarker = L.marker([lat, lng], { icon: L.divIcon({ className:"", html:'<div class="user-marker"></div>', iconSize:[14,14], iconAnchor:[7,7] }) }).addTo(map);
  map.flyTo([lat, lng], 6, { duration: 1.5 });
  reverseGeocodeUser(lat, lng);
}

async function reverseGeocodeUser(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
    const data = await res.json();
    const addr = data.address || {};
    const country = getCountryName(addr.country || "");
    const state = addr.state || addr.province;
    userCountry = country;
    const d = getCountryData(country);
    const price = convertPrice(d.price[currentFuel]);
    const sym = CURRENCY_RATES[currentCurrency].symbol;
    document.getElementById("yourArea").textContent = `${sym}${price.toFixed(2)}`;
    if (state && STATE_DATA[state]) showStatePricePanel(state, STATE_DATA[state], country);
    else showPricePanel(country, d, "country");
    userMarker.bindPopup(`<b>📍 You are here</b><br>${state ? state+", " : ""}${country}<br><span style="color:#4d9fff;font-weight:700">${sym}${price.toFixed(2)}/gal</span>`).openPopup();
  } catch(e) {}
}

// ── Search
async function searchLocation(query) {
  if (!query.trim()) { hideSearchResults(); return; }
  const local = searchLocalData(query);
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`);
    const nom = await res.json();
    const combined = [...local, ...nom.filter(r => !local.find(l => l.label.toLowerCase().includes(r.display_name.split(",")[0].toLowerCase()))).slice(0,4).map(r => ({ label: r.display_name.split(",").slice(0,3).join(", "), icon:"🔍", sub: r.type, lat: parseFloat(r.lat), lng: parseFloat(r.lon), type:"nominatim", raw:r }))];
    renderSearchResults(combined);
  } catch(e) { renderSearchResults(local); }
}

function searchLocalData(q) {
  q = q.toLowerCase();
  const r = [];
  Object.entries(CITY_DATA).forEach(([city,cd]) => { if (city.toLowerCase().includes(q)) r.push({ label:city, icon:"📍", sub:cd.state||cd.country, lat:cd.lat, lng:cd.lng, type:"city", key:city }); });
  Object.entries(STATE_DATA).forEach(([state,sd]) => { if (state.toLowerCase().includes(q)) r.push({ label:state, icon:"🗺", sub:sd.country, type:"state", key:state }); });
  Object.keys(GAS_DATA).forEach(c => { if (c!=="DEFAULT" && c.toLowerCase().includes(q)) r.push({ label:c, icon:"🌍", sub:"Country", type:"country", key:c }); });
  return r.slice(0,4);
}

function renderSearchResults(results) {
  const list = document.getElementById("searchResults");
  if (!results.length) { hideSearchResults(); return; }
  list.innerHTML = results.map((r,i) => `<li class="search-result-item" data-i="${i}"><span class="sri-icon">${r.icon||"📌"}</span><span class="sri-main">${r.label}</span><span class="sri-sub">${r.sub||""}</span></li>`).join("");
  list.classList.remove("hidden");
  list.querySelectorAll(".search-result-item").forEach((el,i) => el.addEventListener("click", () => selectSearchResult(results[i])));
}

async function selectSearchResult(r) {
  hideSearchResults();
  document.getElementById("searchInput").value = r.label;
  if (r.type === "city") {
    const cd = CITY_DATA[r.key];
    map.flyTo([cd.lat, cd.lng], 10, { duration:1.2 });
    showCityPricePanel(r.key, cd);
    placeSearchMarker(cd.lat, cd.lng, r.label);
  } else if (r.type === "state") {
    const sd = STATE_DATA[r.key];
    try { const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(r.key)}&format=json&limit=1`); const d = await res.json(); if(d[0]) map.flyTo([parseFloat(d[0].lat),parseFloat(d[0].lon)],7,{duration:1.2}); } catch(e){}
    showStatePricePanel(r.key, sd, sd.country);
  } else if (r.type === "country") {
    try { const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(r.key)}&format=json&limit=1`); const d = await res.json(); if(d[0]) map.flyTo([parseFloat(d[0].lat),parseFloat(d[0].lon)],4,{duration:1.2}); } catch(e){}
    showPricePanel(r.key, getCountryData(r.key), "country");
  } else {
    map.flyTo([r.lat, r.lng], 10, { duration:1.2 });
    placeSearchMarker(r.lat, r.lng, r.label);
    reverseGeocodeClick(r.lat, r.lng, getCountryName(r.raw?.address?.country||""));
  }
}

function placeSearchMarker(lat, lng, label) {
  const m = L.marker([lat,lng], { icon: L.divIcon({ className:"", html:'<div class="search-marker">📌</div>', iconSize:[24,24], iconAnchor:[12,12] }) }).addTo(map);
  m.bindPopup(`<b>${label}</b>`).openPopup();
  setTimeout(() => map.removeLayer(m), 8000);
}

function hideSearchResults() { document.getElementById("searchResults").classList.add("hidden"); }

function refreshMap() {
  if (geojsonLayer) geojsonLayer.setStyle(f => styleFeature(f));
  refreshCityMarkers();
}

// ── Boot
document.addEventListener("DOMContentLoaded", () => {
  initMap();

  const modal = document.getElementById("locationModal");
  document.getElementById("allowLocation").addEventListener("click", () => { modal.classList.add("hidden"); requestLocation(); });
  document.getElementById("denyLocation").addEventListener("click",  () => modal.classList.add("hidden"));
  document.getElementById("locateBtn").addEventListener("click", requestLocation);

  document.getElementById("fuelType").addEventListener("change", e => { currentFuel = e.target.value; refreshMap(); });
  document.getElementById("currency").addEventListener("change", e => { currentCurrency = e.target.value; refreshMap(); document.querySelector(".legend-title").textContent = `Price / Gallon (${currentCurrency})`; });
  document.getElementById("closePanel").addEventListener("click", () => document.getElementById("pricePanel").classList.add("hidden"));

  const inp = document.getElementById("searchInput");
  const clr = document.getElementById("searchClear");
  inp.addEventListener("input", e => { clr.classList.toggle("hidden", !e.target.value); clearTimeout(searchDebounce); searchDebounce = setTimeout(() => searchLocation(e.target.value), 300); });
  inp.addEventListener("keydown", e => { if(e.key==="Escape"){ hideSearchResults(); inp.blur(); } });
  clr.addEventListener("click", () => { inp.value=""; clr.classList.add("hidden"); hideSearchResults(); inp.focus(); });
  document.addEventListener("click", e => { if(!e.target.closest("#searchContainer")) hideSearchResults(); });

  setTimeout(() => modal.classList.remove("hidden"), 900);
});
