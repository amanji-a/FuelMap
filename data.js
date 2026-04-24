// Gas price data — Updated April 2026
// Sources: GasBuddy, GlobalPetrolPrices.com, EIA, IEA
const GAS_DATA = {
  // North America
  "United States": {
    region: "North America",
    price: { regular: 3.18, premium: 3.74, diesel: 3.52 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 54, color: "#f78166" },
      refining:     { label: "Refining & Profit",  pct: 14, color: "#ffa657" },
      distribution: { label: "Distribution & Marketing", pct: 11, color: "#d2a8ff" },
      taxes:        { label: "Federal & State Tax", pct: 17, color: "#79c0ff" },
      tariffs:      { label: "Import Tariffs",     pct: 4,  color: "#56d364" },
    },
    note: "US prices fell in early 2026 as crude dropped below $65/bbl. California still leads at ~$4.50/gal due to state carbon taxes. Texas remains cheapest at ~$2.65/gal.",
    compare: { "California": "$4.48", "Texas": "$2.65", "New York": "$3.42", "Florida": "$3.05" }
  },
  "Canada": {
    region: "North America",
    price: { regular: 3.98, premium: 4.62, diesel: 4.20 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 48, color: "#f78166" },
      refining:     { label: "Refining",           pct: 12, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 10, color: "#d2a8ff" },
      taxes:        { label: "Federal & Provincial Tax", pct: 26, color: "#79c0ff" },
      tariffs:      { label: "Carbon Levy",        pct: 4,  color: "#56d364" },
    },
    note: "Canada's carbon price rose to $80/tonne in April 2026. BC and Quebec remain most expensive. Alberta benefits from proximity to oil sands.",
    compare: { "British Columbia": "$4.95", "Ontario": "$3.88", "Alberta": "$3.55", "Quebec": "$4.20" }
  },
  "Mexico": {
    region: "North America",
    price: { regular: 3.62, premium: 4.05, diesel: 3.78 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 50, color: "#f78166" },
      refining:     { label: "Refining (PEMEX)",   pct: 18, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 12, color: "#d2a8ff" },
      taxes:        { label: "IEPS & VAT",         pct: 16, color: "#79c0ff" },
      tariffs:      { label: "Import Costs",       pct: 4,  color: "#56d364" },
    },
    note: "Mexico's PEMEX continues to struggle with aging infrastructure. IEPS tax adjustments in 2025 kept prices relatively stable despite peso volatility.",
    compare: { "Mexico City": "$3.62", "Monterrey": "$3.55", "Guadalajara": "$3.65" }
  },

  // Europe
  "United Kingdom": {
    region: "Europe",
    price: { regular: 7.08, premium: 7.72, diesel: 7.45 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 33, color: "#f78166" },
      refining:     { label: "Refining",           pct: 8,  color: "#ffa657" },
      distribution: { label: "Distribution & Retail", pct: 7, color: "#d2a8ff" },
      taxes:        { label: "Fuel Duty + VAT",    pct: 48, color: "#79c0ff" },
      tariffs:      { label: "Post-Brexit Tariffs", pct: 4, color: "#56d364" },
    },
    note: "UK fuel duty remains frozen at £0.5295/litre since 2011. The 2026 Spring Budget maintained the freeze. Sterling weakness vs USD keeps USD-equivalent prices elevated.",
    compare: { "London": "$7.45", "Manchester": "$7.00", "Scotland": "$7.15" }
  },
  "Germany": {
    region: "Europe",
    price: { regular: 6.82, premium: 7.50, diesel: 6.58 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 34, color: "#f78166" },
      refining:     { label: "Refining",           pct: 9,  color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 8,  color: "#d2a8ff" },
      taxes:        { label: "Energy Tax + VAT",   pct: 45, color: "#79c0ff" },
      tariffs:      { label: "EU Import Duties",   pct: 4,  color: "#56d364" },
    },
    note: "Germany's energy tax (Energiesteuer) is €0.6545/litre. Lower crude prices in 2026 brought some relief. The coalition government rejected further fuel tax cuts.",
    compare: { "Berlin": "$6.85", "Munich": "$6.95", "Hamburg": "$6.75" }
  },
  "France": {
    region: "Europe",
    price: { regular: 6.70, premium: 7.38, diesel: 6.42 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 35, color: "#f78166" },
      refining:     { label: "Refining",           pct: 9,  color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 7,  color: "#d2a8ff" },
      taxes:        { label: "TICPE + VAT",        pct: 45, color: "#79c0ff" },
      tariffs:      { label: "EU Duties",          pct: 4,  color: "#56d364" },
    },
    note: "France's TICPE tax is the dominant cost component. The 2025 budget increased the carbon component of TICPE. Diesel prices fell more than petrol due to lower crude.",
    compare: { "Paris": "$6.88", "Lyon": "$6.65", "Marseille": "$6.60" }
  },
  "Norway": {
    region: "Europe",
    price: { regular: 8.90, premium: 9.55, diesel: 8.10 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 28, color: "#f78166" },
      refining:     { label: "Refining",           pct: 7,  color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 6,  color: "#d2a8ff" },
      taxes:        { label: "CO2 Tax + VAT",      pct: 55, color: "#79c0ff" },
      tariffs:      { label: "Other Levies",       pct: 4,  color: "#56d364" },
    },
    note: "Norway's CO2 tax reached NOK 1,176/tonne in 2026 — the world's highest. Despite being a major oil exporter, Norway deliberately taxes fuel heavily to accelerate EV adoption (85%+ of new car sales are EVs).",
    compare: { "Oslo": "$9.10", "Bergen": "$8.80", "Stavanger": "$8.70" }
  },
  "Russia": {
    region: "Europe",
    price: { regular: 1.95, premium: 2.28, diesel: 2.05 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 55, color: "#f78166" },
      refining:     { label: "Refining",           pct: 15, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 12, color: "#d2a8ff" },
      taxes:        { label: "Excise + VAT",       pct: 14, color: "#79c0ff" },
      tariffs:      { label: "Export Duties",      pct: 4,  color: "#56d364" },
    },
    note: "Russia's ruble depreciation has kept USD-equivalent prices low. Domestic fuel prices are regulated by the government. Rosneft and Lukoil dominate supply.",
    compare: { "Moscow": "$1.98", "St. Petersburg": "$1.95", "Siberia": "$1.90" }
  },

  // Middle East
  "Saudi Arabia": {
    region: "Middle East",
    price: { regular: 0.91, premium: 1.10, diesel: 0.75 },
    breakdown: {
      crude_oil:    { label: "Crude Oil (Aramco)", pct: 60, color: "#f78166" },
      refining:     { label: "Refining",           pct: 20, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 15, color: "#d2a8ff" },
      taxes:        { label: "VAT (15%)",          pct: 5,  color: "#79c0ff" },
      tariffs:      { label: "Subsidies (offset)", pct: 0,  color: "#56d364" },
    },
    note: "Saudi Aramco prices unchanged since 2018 Vision 2030 reforms. At $0.91/gal, Saudi Arabia has the world's cheapest market-priced fuel. The government absorbs ~$0.80/gal in implicit subsidy.",
    compare: { "Riyadh": "$0.91", "Jeddah": "$0.91", "Dammam": "$0.91" }
  },
  "Iran": {
    region: "Middle East",
    price: { regular: 0.14, premium: 0.22, diesel: 0.09 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 30, color: "#f78166" },
      refining:     { label: "Refining",           pct: 15, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 10, color: "#d2a8ff" },
      taxes:        { label: "Minimal Tax",        pct: 5,  color: "#79c0ff" },
      tariffs:      { label: "Government Subsidy", pct: -60, color: "#56d364" },
    },
    note: "Iran's fuel subsidy remains massive despite IMF pressure to reform. A small price increase in late 2025 triggered protests. The true market cost is ~$3.50/gal.",
    compare: { "Tehran": "$0.14", "Isfahan": "$0.14", "Mashhad": "$0.14" }
  },
  "UAE": {
    region: "Middle East",
    price: { regular: 2.48, premium: 2.68, diesel: 2.25 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 55, color: "#f78166" },
      refining:     { label: "Refining",           pct: 18, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 15, color: "#d2a8ff" },
      taxes:        { label: "VAT (5%)",           pct: 8,  color: "#79c0ff" },
      tariffs:      { label: "Other",              pct: 4,  color: "#56d364" },
    },
    note: "UAE's Fuel Price Committee set April 2026 prices at AED 2.31/litre for Special 95. Prices track global crude closely. No fuel-specific excise tax applies.",
    compare: { "Dubai": "$2.48", "Abu Dhabi": "$2.48", "Sharjah": "$2.48" }
  },

  // Asia
  "China": {
    region: "Asia",
    price: { regular: 4.62, premium: 5.15, diesel: 4.38 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 45, color: "#f78166" },
      refining:     { label: "Refining (Sinopec/PetroChina)", pct: 15, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 10, color: "#d2a8ff" },
      taxes:        { label: "Consumption Tax + VAT", pct: 26, color: "#79c0ff" },
      tariffs:      { label: "Import Tariffs",     pct: 4,  color: "#56d364" },
    },
    note: "China's NDRC adjusted prices downward in Q1 2026 following crude declines. Consumption tax remains ¥1.52/litre. EV adoption is reducing gasoline demand significantly.",
    compare: { "Beijing": "$4.65", "Shanghai": "$4.70", "Guangzhou": "$4.60", "Chengdu": "$4.55" }
  },
  "Japan": {
    region: "Asia",
    price: { regular: 5.28, premium: 5.75, diesel: 4.62 },
    breakdown: {
      crude_oil:    { label: "Crude Oil (100% imported)", pct: 42, color: "#f78166" },
      refining:     { label: "Refining",           pct: 10, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 8,  color: "#d2a8ff" },
      taxes:        { label: "Gasoline Tax + Consumption Tax", pct: 36, color: "#79c0ff" },
      tariffs:      { label: "Import Duties",      pct: 4,  color: "#56d364" },
    },
    note: "Japan extended its fuel subsidy program through mid-2026, capping wholesale prices. The yen's weakness vs USD keeps import costs elevated. Japan imports 100% of its crude.",
    compare: { "Tokyo": "$5.35", "Osaka": "$5.22", "Hokkaido": "$5.45" }
  },
  "India": {
    region: "Asia",
    price: { regular: 4.18, premium: 4.65, diesel: 3.88 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 40, color: "#f78166" },
      refining:     { label: "Refining",           pct: 12, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 8,  color: "#d2a8ff" },
      taxes:        { label: "Central Excise + State VAT", pct: 36, color: "#79c0ff" },
      tariffs:      { label: "Customs Duty",       pct: 4,  color: "#56d364" },
    },
    note: "India cut central excise duty by ₹2/litre in late 2025 ahead of state elections. State VAT still varies widely — Maharashtra and Rajasthan remain the most expensive states.",
    compare: { "Mumbai": "$4.38", "Delhi": "$4.12", "Chennai": "$4.22", "Kolkata": "$4.18" }
  },
  "South Korea": {
    region: "Asia",
    price: { regular: 5.88, premium: 6.45, diesel: 5.22 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 38, color: "#f78166" },
      refining:     { label: "Refining",           pct: 10, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 8,  color: "#d2a8ff" },
      taxes:        { label: "Traffic/Energy/Environment Tax + VAT", pct: 40, color: "#79c0ff" },
      tariffs:      { label: "Import Duties",      pct: 4,  color: "#56d364" },
    },
    note: "South Korea extended its fuel tax cut (−25% on transport energy tax) through June 2026. The won's depreciation partially offset crude price declines.",
    compare: { "Seoul": "$5.95", "Busan": "$5.82", "Incheon": "$5.88" }
  },

  // South America
  "Brazil": {
    region: "South America",
    price: { regular: 3.72, premium: 4.25, diesel: 3.48 },
    breakdown: {
      crude_oil:    { label: "Crude Oil (Petrobras)", pct: 44, color: "#f78166" },
      refining:     { label: "Refining",           pct: 14, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 12, color: "#d2a8ff" },
      taxes:        { label: "CIDE + ICMS + PIS/COFINS", pct: 26, color: "#79c0ff" },
      tariffs:      { label: "Import Tariffs",     pct: 4,  color: "#56d364" },
    },
    note: "Petrobras adopted a new pricing policy in 2024 decoupling from daily crude fluctuations. ICMS was standardized at 18% nationally in 2023, reducing regional price gaps.",
    compare: { "São Paulo": "$3.85", "Rio de Janeiro": "$3.78", "Brasília": "$3.68" }
  },
  "Venezuela": {
    region: "South America",
    price: { regular: 0.02, premium: 0.04, diesel: 0.01 },
    breakdown: {
      crude_oil:    { label: "Crude Oil (PDVSA)",  pct: 20, color: "#f78166" },
      refining:     { label: "Refining",           pct: 10, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 5,  color: "#d2a8ff" },
      taxes:        { label: "Minimal Tax",        pct: 5,  color: "#79c0ff" },
      tariffs:      { label: "Massive Subsidy",    pct: -40, color: "#56d364" },
    },
    note: "Venezuela's fuel remains essentially free. PDVSA production has partially recovered to ~900k bbl/day in 2026 following partial sanctions relief, but domestic prices remain symbolic.",
    compare: { "Caracas": "$0.02", "Maracaibo": "$0.02", "Valencia": "$0.02" }
  },
  "Argentina": {
    region: "South America",
    price: { regular: 2.85, premium: 3.38, diesel: 2.72 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 46, color: "#f78166" },
      refining:     { label: "Refining",           pct: 14, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 12, color: "#d2a8ff" },
      taxes:        { label: "ICL + VAT",          pct: 24, color: "#79c0ff" },
      tariffs:      { label: "Other",              pct: 4,  color: "#56d364" },
    },
    note: "Argentina's Milei government deregulated fuel prices in 2024, ending decades of price controls. Prices now track international markets but peso devaluation keeps USD-equivalent prices lower.",
    compare: { "Buenos Aires": "$2.88", "Córdoba": "$2.82", "Rosario": "$2.80" }
  },

  // Africa
  "Nigeria": {
    region: "Africa",
    price: { regular: 1.42, premium: 1.68, diesel: 2.05 },
    breakdown: {
      crude_oil:    { label: "Crude Oil (NNPC)",   pct: 50, color: "#f78166" },
      refining:     { label: "Refining (imported)", pct: 20, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 15, color: "#d2a8ff" },
      taxes:        { label: "Minimal Tax",        pct: 10, color: "#79c0ff" },
      tariffs:      { label: "Subsidy (removed 2023)", pct: 5, color: "#56d364" },
    },
    note: "Nigeria's Dangote Refinery (650k bbl/day capacity) began full operations in 2025, reducing import dependency. Prices have stabilized but remain high relative to pre-subsidy-removal levels.",
    compare: { "Lagos": "$1.48", "Abuja": "$1.42", "Kano": "$1.38" }
  },
  "South Africa": {
    region: "Africa",
    price: { regular: 3.88, premium: 4.35, diesel: 3.98 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 42, color: "#f78166" },
      refining:     { label: "Refining",           pct: 12, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 10, color: "#d2a8ff" },
      taxes:        { label: "General Fuel Levy + Road Accident Fund", pct: 32, color: "#79c0ff" },
      tariffs:      { label: "Customs & Excise",   pct: 4,  color: "#56d364" },
    },
    note: "South Africa's April 2026 fuel price was set at R22.48/litre for 95 unleaded. The Road Accident Fund levy (R2.18/litre) and General Fuel Levy (R3.96/litre) are the largest tax components.",
    compare: { "Johannesburg": "$3.92", "Cape Town": "$3.88", "Durban": "$3.85" }
  },
  "Libya": {
    region: "Africa",
    price: { regular: 0.10, premium: 0.15, diesel: 0.08 },
    breakdown: {
      crude_oil:    { label: "Crude Oil (NOC)",    pct: 25, color: "#f78166" },
      refining:     { label: "Refining",           pct: 10, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 5,  color: "#d2a8ff" },
      taxes:        { label: "No Tax",             pct: 0,  color: "#79c0ff" },
      tariffs:      { label: "Heavy Subsidy",      pct: -40, color: "#56d364" },
    },
    note: "Libya's NOC maintains heavily subsidized prices. Oil production recovered to ~1.2M bbl/day in 2025 following political stabilization. Fuel smuggling to neighboring countries remains a major issue.",
    compare: { "Tripoli": "$0.10", "Benghazi": "$0.10" }
  },

  // Oceania
  "Australia": {
    region: "Oceania",
    price: { regular: 4.92, premium: 5.48, diesel: 4.82 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 44, color: "#f78166" },
      refining:     { label: "Refining (mostly imported)", pct: 12, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 10, color: "#d2a8ff" },
      taxes:        { label: "Fuel Excise + GST",  pct: 30, color: "#79c0ff" },
      tariffs:      { label: "Import Costs",       pct: 4,  color: "#56d364" },
    },
    note: "Australia's fuel excise is A$0.496/litre, CPI-indexed. Lower crude in 2026 brought prices down from 2023 highs. Australia remains almost entirely dependent on imported refined fuel.",
    compare: { "Sydney": "$5.02", "Melbourne": "$4.88", "Brisbane": "$4.82", "Perth": "$4.95" }
  },

  // Default fallback
  "DEFAULT": {
    region: "Unknown",
    price: { regular: 3.50, premium: 4.00, diesel: 3.70 },
    breakdown: {
      crude_oil:    { label: "Crude Oil",         pct: 50, color: "#f78166" },
      refining:     { label: "Refining",           pct: 15, color: "#ffa657" },
      distribution: { label: "Distribution",       pct: 10, color: "#d2a8ff" },
      taxes:        { label: "Taxes & Duties",     pct: 21, color: "#79c0ff" },
      tariffs:      { label: "Tariffs",            pct: 4,  color: "#56d364" },
    },
    note: "Detailed breakdown data not available for this region. Figures shown are global averages.",
    compare: {}
  }
};

// Currency conversion rates (approximate, relative to USD)
const CURRENCY_RATES = {
  USD: { symbol: "$",  rate: 1.0 },
  EUR: { symbol: "€",  rate: 0.92 },
  GBP: { symbol: "£",  rate: 0.79 },
};

// Country name aliases (GeoJSON names → our data keys)
const COUNTRY_ALIASES = {
  "United States of America": "United States",
  "USA": "United States",
  "UK": "United Kingdom",
  "Great Britain": "United Kingdom",
  "Korea, Republic of": "South Korea",
  "Republic of Korea": "South Korea",
  "Iran (Islamic Republic of)": "Iran",
  "Russian Federation": "Russia",
  "Venezuela, Bolivarian Republic of": "Venezuela",
  "United Arab Emirates": "UAE",
};

// ── State-level data — Updated April 2026 ─────────────────────────────────
const STATE_DATA = {
  "California":       { country: "United States", price: { regular: 4.48, premium: 5.02, diesel: 4.75 }, note: "California's LCFS carbon credit costs hit a record in early 2026, adding ~$0.35/gal. State gas tax is $0.579/gal.", compare: { "Los Angeles": "$4.62", "San Francisco": "$4.78", "San Diego": "$4.48", "Sacramento": "$4.42" } },
  "Texas":            { country: "United States", price: { regular: 2.65, premium: 3.18, diesel: 2.92 }, note: "Texas benefits from proximity to Gulf Coast refineries and a low state gas tax ($0.20/gal). Permian Basin production keeps supply ample.", compare: { "Houston": "$2.62", "Dallas": "$2.65", "Austin": "$2.68", "San Antonio": "$2.62" } },
  "New York":         { country: "United States", price: { regular: 3.42, premium: 3.95, diesel: 3.68 }, note: "NYC metro adds local taxes. The MTA surcharge adds $0.17/gal in NYC. Upstate NY is ~$0.40 cheaper than the city.", compare: { "New York City": "$3.72", "Buffalo": "$3.22", "Albany": "$3.30", "Rochester": "$3.28" } },
  "Florida":          { country: "United States", price: { regular: 3.05, premium: 3.58, diesel: 3.32 }, note: "Florida's gas tax is $0.362/gal. No state income tax. Port Everglades is a major fuel import hub for the Southeast.", compare: { "Miami": "$3.18", "Orlando": "$3.02", "Tampa": "$3.00", "Jacksonville": "$2.98" } },
  "Washington":       { country: "United States", price: { regular: 4.22, premium: 4.75, diesel: 4.45 }, note: "Washington's Climate Commitment Act cap-and-trade adds ~$0.45/gal. State gas tax is $0.494/gal — 2nd highest in the US.", compare: { "Seattle": "$4.38", "Spokane": "$3.98", "Tacoma": "$4.28" } },
  "Arizona":          { country: "United States", price: { regular: 3.12, premium: 3.65, diesel: 3.38 }, note: "Arizona has a low gas tax ($0.18/gal) and benefits from proximity to California refineries. Phoenix is a major pipeline hub.", compare: { "Phoenix": "$3.10", "Tucson": "$3.15", "Scottsdale": "$3.18" } },
  "Nevada":           { country: "United States", price: { regular: 3.68, premium: 4.22, diesel: 3.82 }, note: "Nevada's remote geography and tourism demand push prices higher. Las Vegas strip stations charge a premium.", compare: { "Las Vegas": "$3.78", "Reno": "$3.58", "Henderson": "$3.72" } },
  "Illinois":         { country: "United States", price: { regular: 3.58, premium: 4.12, diesel: 3.88 }, note: "Illinois has one of the highest combined state+local gas taxes. Chicago city tax adds $0.08/gal on top of state tax.", compare: { "Chicago": "$3.92", "Springfield": "$3.38", "Rockford": "$3.42" } },
  "Georgia":          { country: "United States", price: { regular: 2.88, premium: 3.42, diesel: 3.15 }, note: "Georgia has a low gas tax and benefits from Colonial Pipeline access. Atlanta is a major Southeast fuel distribution hub.", compare: { "Atlanta": "$2.92", "Savannah": "$2.85", "Augusta": "$2.82" } },
  "Colorado":         { country: "United States", price: { regular: 3.28, premium: 3.82, diesel: 3.52 }, note: "Colorado's gas tax is $0.22/gal. Denver requires reformulated fuel (RFG) which adds ~$0.10/gal vs rural areas.", compare: { "Denver": "$3.38", "Colorado Springs": "$3.22", "Boulder": "$3.42" } },
  "Ohio":             { country: "United States", price: { regular: 2.95, premium: 3.48, diesel: 3.22 }, note: "Ohio's gas tax is $0.385/gal. Proximity to Midwest refineries and the Buckeye Pipeline system keeps prices competitive.", compare: { "Columbus": "$2.98", "Cleveland": "$2.92", "Cincinnati": "$2.95" } },
  "Michigan":         { country: "United States", price: { regular: 3.08, premium: 3.62, diesel: 3.38 }, note: "Michigan's gas tax is $0.272/gal. Detroit metro benefits from nearby Canadian refinery capacity via the Enbridge pipeline system.", compare: { "Detroit": "$3.12", "Grand Rapids": "$3.05", "Lansing": "$3.08" } },
  "Pennsylvania":     { country: "United States", price: { regular: 3.42, premium: 3.95, diesel: 3.72 }, note: "Pennsylvania has the highest state gas tax in the US ($0.576/gal), funding extensive road and bridge infrastructure.", compare: { "Philadelphia": "$3.58", "Pittsburgh": "$3.38", "Allentown": "$3.45" } },
  "Oregon":           { country: "United States", price: { regular: 3.95, premium: 4.48, diesel: 4.18 }, note: "Oregon's Clean Fuels Program (low-carbon fuel standard) adds ~$0.25/gal. Oregon and New Jersey are the only states where you can't pump your own gas.", compare: { "Portland": "$4.05", "Eugene": "$3.88", "Salem": "$3.92" } },
  "Hawaii":           { country: "United States", price: { regular: 4.82, premium: 5.35, diesel: 5.02 }, note: "Hawaii's isolation means all fuel is shipped in, adding ~$0.80/gal in transport costs. Maui is typically the most expensive island.", compare: { "Honolulu": "$4.78", "Maui": "$5.02", "Kauai": "$4.98", "Big Island": "$4.88" } },
  "Alaska":           { country: "United States", price: { regular: 4.35, premium: 4.88, diesel: 4.58 }, note: "Despite being an oil-producing state, Alaska's remote communities pay extremely high prices. Fairbanks and rural villages can exceed $7/gal.", compare: { "Anchorage": "$4.15", "Fairbanks": "$4.55", "Juneau": "$4.65" } },
  "British Columbia":  { country: "Canada", price: { regular: 4.95, premium: 5.52, diesel: 5.12 }, note: "BC's carbon tax reached $80/tonne in 2026. The Metro Vancouver transit levy adds C$0.17/L. BC has Canada's highest pump prices.", compare: { "Vancouver": "$5.08", "Victoria": "$4.95", "Kelowna": "$4.78" } },
  "Ontario":           { country: "Canada", price: { regular: 3.88, premium: 4.45, diesel: 4.08 }, note: "Ontario's provincial gas tax was restored to full rate in 2024. Toronto prices include a municipal levy of C$0.015/L.", compare: { "Toronto": "$4.02", "Ottawa": "$3.82", "Hamilton": "$3.88" } },
  "Alberta":           { country: "Canada", price: { regular: 3.55, premium: 4.12, diesel: 3.75 }, note: "Alberta has no provincial sales tax and is Canada's oil heartland. Calgary and Edmonton consistently have Canada's cheapest fuel.", compare: { "Calgary": "$3.52", "Edmonton": "$3.55", "Red Deer": "$3.48" } },
  "Quebec":            { country: "Canada", price: { regular: 4.20, premium: 4.78, diesel: 4.38 }, note: "Quebec's cap-and-trade carbon market and Montreal transit levy keep prices elevated. Quebec City is ~C$0.05/L cheaper than Montreal.", compare: { "Montreal": "$4.35", "Quebec City": "$4.12", "Laval": "$4.28" } },
  "Bavaria":           { country: "Germany", price: { regular: 6.95, premium: 7.62, diesel: 6.68 }, note: "Bavaria typically runs slightly above the German average due to distance from North Sea ports and higher tourism demand.", compare: { "Munich": "$7.02", "Nuremberg": "$6.88", "Augsburg": "$6.92" } },
  "Berlin":            { country: "Germany", price: { regular: 6.82, premium: 7.50, diesel: 6.55 }, note: "Berlin city-state prices track the German average closely. High station density in the city keeps retail margins thin.", compare: { "Berlin-Mitte": "$6.88", "Berlin-Spandau": "$6.75" } },
  "New South Wales":   { country: "Australia", price: { regular: 5.02, premium: 5.58, diesel: 4.92 }, note: "NSW includes Sydney, Australia's most expensive fuel market. The weekly price cycle (cheapest Tuesday, most expensive Friday) is well-documented.", compare: { "Sydney": "$5.12", "Newcastle": "$4.92", "Wollongong": "$4.98" } },
  "Victoria":          { country: "Australia", price: { regular: 4.88, premium: 5.45, diesel: 4.78 }, note: "Victoria's weekly price cycle sees Melbourne prices dip on Wednesdays. The ACCC monitors retail margins closely.", compare: { "Melbourne": "$4.95", "Geelong": "$4.82", "Ballarat": "$4.78" } },
  "Queensland":        { country: "Australia", price: { regular: 4.82, premium: 5.38, diesel: 4.72 }, note: "Queensland's fuel subsidy scheme (20c/L rebate) was extended through 2026. Remote outback areas pay significantly more.", compare: { "Brisbane": "$4.88", "Gold Coast": "$4.82", "Cairns": "$5.02" } },
  "Western Australia": { country: "Australia", price: { regular: 4.98, premium: 5.55, diesel: 4.88 }, note: "WA's FuelWatch scheme provides next-day price transparency. Perth's geographic isolation from eastern refineries adds transport costs.", compare: { "Perth": "$4.98", "Fremantle": "$4.92", "Bunbury": "$5.05" } },
};

// ── City-level data — Updated April 2026 ──────────────────────────────────
const CITY_DATA = {
  "Los Angeles":    { state: "California",   country: "United States", lat: 34.05, lng: -118.24, price: { regular: 4.62, premium: 5.18, diesel: 4.88 } },
  "San Francisco":  { state: "California",   country: "United States", lat: 37.77, lng: -122.42, price: { regular: 4.78, premium: 5.35, diesel: 5.02 } },
  "New York City":  { state: "New York",     country: "United States", lat: 40.71, lng: -74.01,  price: { regular: 3.72, premium: 4.28, diesel: 4.02 } },
  "Houston":        { state: "Texas",        country: "United States", lat: 29.76, lng: -95.37,  price: { regular: 2.62, premium: 3.15, diesel: 2.88 } },
  "Chicago":        { state: "Illinois",     country: "United States", lat: 41.88, lng: -87.63,  price: { regular: 3.92, premium: 4.45, diesel: 4.18 } },
  "Phoenix":        { state: "Arizona",      country: "United States", lat: 33.45, lng: -112.07, price: { regular: 3.10, premium: 3.62, diesel: 3.35 } },
  "Seattle":        { state: "Washington",   country: "United States", lat: 47.61, lng: -122.33, price: { regular: 4.38, premium: 4.92, diesel: 4.58 } },
  "Miami":          { state: "Florida",      country: "United States", lat: 25.77, lng: -80.19,  price: { regular: 3.18, premium: 3.72, diesel: 3.45 } },
  "Denver":         { state: "Colorado",     country: "United States", lat: 39.74, lng: -104.98, price: { regular: 3.38, premium: 3.92, diesel: 3.62 } },
  "Las Vegas":      { state: "Nevada",       country: "United States", lat: 36.17, lng: -115.14, price: { regular: 3.78, premium: 4.32, diesel: 3.95 } },
  "Atlanta":        { state: "Georgia",      country: "United States", lat: 33.75, lng: -84.39,  price: { regular: 2.92, premium: 3.45, diesel: 3.18 } },
  "Philadelphia":   { state: "Pennsylvania", country: "United States", lat: 39.95, lng: -75.17,  price: { regular: 3.58, premium: 4.12, diesel: 3.85 } },
  "Honolulu":       { state: "Hawaii",       country: "United States", lat: 21.31, lng: -157.86, price: { regular: 4.78, premium: 5.32, diesel: 5.00 } },
  "Anchorage":      { state: "Alaska",       country: "United States", lat: 61.22, lng: -149.90, price: { regular: 4.15, premium: 4.68, diesel: 4.38 } },
  "Portland":       { state: "Oregon",       country: "United States", lat: 45.52, lng: -122.68, price: { regular: 4.05, premium: 4.58, diesel: 4.28 } },
  "Toronto":        { state: "Ontario",          country: "Canada", lat: 43.65, lng: -79.38,  price: { regular: 4.02, premium: 4.58, diesel: 4.22 } },
  "Vancouver":      { state: "British Columbia", country: "Canada", lat: 49.28, lng: -123.12, price: { regular: 5.08, premium: 5.65, diesel: 5.25 } },
  "Calgary":        { state: "Alberta",          country: "Canada", lat: 51.05, lng: -114.07, price: { regular: 3.52, premium: 4.08, diesel: 3.72 } },
  "Montreal":       { state: "Quebec",           country: "Canada", lat: 45.50, lng: -73.57,  price: { regular: 4.35, premium: 4.92, diesel: 4.52 } },
  "London":         { state: "England",    country: "United Kingdom", lat: 51.51, lng: -0.13,   price: { regular: 7.45, premium: 8.12, diesel: 7.68 } },
  "Paris":          { state: "Île-de-France", country: "France",    lat: 48.86, lng: 2.35,    price: { regular: 6.88, premium: 7.55, diesel: 6.62 } },
  "Berlin":         { state: "Berlin",     country: "Germany",       lat: 52.52, lng: 13.40,   price: { regular: 6.82, premium: 7.50, diesel: 6.55 } },
  "Munich":         { state: "Bavaria",    country: "Germany",       lat: 48.14, lng: 11.58,   price: { regular: 7.02, premium: 7.68, diesel: 6.75 } },
  "Oslo":           { state: "Oslo",       country: "Norway",        lat: 59.91, lng: 10.75,   price: { regular: 9.10, premium: 9.75, diesel: 8.25 } },
  "Moscow":         { state: "Moscow",     country: "Russia",        lat: 55.75, lng: 37.62,   price: { regular: 1.98, premium: 2.32, diesel: 2.08 } },
  "Tokyo":          { state: "Tokyo",      country: "Japan",         lat: 35.68, lng: 139.69,  price: { regular: 5.35, premium: 5.82, diesel: 4.68 } },
  "Beijing":        { state: "Beijing",    country: "China",         lat: 39.91, lng: 116.39,  price: { regular: 4.65, premium: 5.18, diesel: 4.42 } },
  "Shanghai":       { state: "Shanghai",   country: "China",         lat: 31.23, lng: 121.47,  price: { regular: 4.70, premium: 5.22, diesel: 4.45 } },
  "Mumbai":         { state: "Maharashtra", country: "India",        lat: 19.08, lng: 72.88,   price: { regular: 4.38, premium: 4.85, diesel: 4.08 } },
  "Seoul":          { state: "Seoul",      country: "South Korea",   lat: 37.57, lng: 126.98,  price: { regular: 5.95, premium: 6.52, diesel: 5.28 } },
  "Dubai":          { state: "Dubai",      country: "UAE",           lat: 25.20, lng: 55.27,   price: { regular: 2.48, premium: 2.68, diesel: 2.25 } },
  "Sydney":         { state: "New South Wales", country: "Australia", lat: -33.87, lng: 151.21, price: { regular: 5.12, premium: 5.68, diesel: 5.02 } },
  "Melbourne":      { state: "Victoria",        country: "Australia", lat: -37.81, lng: 144.96, price: { regular: 4.95, premium: 5.52, diesel: 4.85 } },
  "São Paulo":      { state: "São Paulo",  country: "Brazil",        lat: -23.55, lng: -46.63,  price: { regular: 3.85, premium: 4.38, diesel: 3.62 } },
  "Buenos Aires":   { state: "Buenos Aires", country: "Argentina",   lat: -34.60, lng: -58.38,  price: { regular: 2.88, premium: 3.42, diesel: 2.75 } },
  "Lagos":          { state: "Lagos",      country: "Nigeria",       lat: 6.52,  lng: 3.38,    price: { regular: 1.48, premium: 1.72, diesel: 2.08 } },
  "Johannesburg":   { state: "Gauteng",    country: "South Africa",  lat: -26.20, lng: 28.04,  price: { regular: 3.92, premium: 4.38, diesel: 4.02 } },
  "Riyadh":         { state: "Riyadh",     country: "Saudi Arabia",  lat: 24.69, lng: 46.72,   price: { regular: 0.91, premium: 1.10, diesel: 0.75 } },
};
