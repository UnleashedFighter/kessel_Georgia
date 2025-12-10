require("dotenv").config();

const STATES = require("./states");
const LOCAL = require("./local_queries");
const ECOM = require("./ecom_queries");

const search = require("./scraper");
const scrape = require("./website_scraper");
const fb = require("./phone_fallback");
const isEcom = require("./ecommerce_filter");
const score = require("./intelligent_scorer");
const revenue = require("./revenue_model");
const send = require("./sheetSender");

async function run() {
  console.log("RUNNING FINAL LOCAL + ECOM (CSE ONLY)...");

  // ========= LOCAL LEADS =========
  for (const state of STATES) {
    for (const q of LOCAL) {

      const query = `${q} ${state}`;
      const results = await search(query);

      for (const it of results) {
        const site = await scrape(it.website);

        let phone = site.phone;
        let email = site.email;

        if (phone === "N/A") phone = await fb(it.name, state);
        if (phone === "N/A" && email === "N/A") continue;

        const lead = {
          lead_type: "local",
          timestamp: new Date().toISOString(),
          state,
          category_or_query: q,
          brand_name: it.name,
          website: it.website,
          email,
          phone,
          address: "N/A",   // CSE cannot give addresses
          contact_page_url: it.website + "/contact",
          products_page_url: "N/A",
          platform_detected: "Local Business",
          snippet: it.snippet
        };

        lead.score = score(lead);
        lead.estimated_revenue = revenue(lead);

        await send(lead);
        await new Promise((res) => setTimeout(res, 300));
      }
    }
  }

  // ========= ECOM LEADS =========
  for (const state of STATES) {
    for (const q of ECOM) {

      const query = `${q} ${state}`;
      const results = await search(query);

      for (const it of results) {
        const site = await scrape(it.website);

        let phone = site.phone;
        let email = site.email;

        if (phone === "N/A") phone = await fb(it.name, state);
        if (phone === "N/A" && email === "N/A") continue;

        if (!isEcom(it.website, site.html)) continue;

        const lead = {
          lead_type: "ecom",
          timestamp: new Date().toISOString(),
          state,
          category_or_query: q,
          brand_name: it.name,
          website: it.website,
          email,
          phone,
          address: "N/A",
          contact_page_url: it.website + "/contact",
          products_page_url: it.website + "/collections",
          platform_detected:
            site.html?.toLowerCase().includes("shopify") ? "Shopify" :
            site.html?.toLowerCase().includes("woocommerce") ? "WooCommerce" :
            site.html?.toLowerCase().includes("wix") ? "Wix" :
            "Unknown",
          snippet: it.snippet
        };

        lead.score = score(lead);
        lead.estimated_revenue = revenue(lead);

        await send(lead);
        await new Promise((res) => setTimeout(res, 300));
      }
    }
  }

  console.log("DONE.");
}

run();
