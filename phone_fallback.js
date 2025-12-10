const axios = require("axios");
require("dotenv").config();

/**
 * Strict US phone number cleaner
 * Ensures:
 *  - 10 digits only
 *  - No decimals
 *  - No weird large integers
 *  - No tracking IDs
 *  - Rejects obvious fake patterns
 */
function cleanPhone(phone) {
  if (!phone || phone === "N/A") return "N/A";

  // Reject any decimals or scientific notation
  if (phone.includes(".") || phone.includes("e")) return "N/A";

  // Extract only digits
  const digits = phone.replace(/\D/g, "");

  // Require 10 or 11 digits (11 only if starts with 1)
  if (digits.length < 10 || digits.length > 11) return "N/A";

  let cleaned = digits;

  // If 11 digits and starts with 1, remove country code
  if (digits.length === 11 && digits.startsWith("1")) {
    cleaned = digits.substring(1);
  }

  // Reject if still not 10 digits
  if (cleaned.length !== 10) return "N/A";

  // Bad bogus patterns (spam numbers)
  const badPrefixes = ["000", "111", "222", "333", "444", "555", "666", "777", "888", "999"];
  if (badPrefixes.some(p => cleaned.startsWith(p))) return "N/A";

  // Reject full repeating bogus patterns
  const badFullPatterns = [
    "1234567890",
    "9999999999",
    "1111111111",
    "0000000000"
  ];
  if (badFullPatterns.includes(cleaned)) return "N/A";

  // Format into (###) ###-####
  return `(${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6)}`;
}

module.exports = async function fallbackPhoneSearch(businessName, state) {

  const key = process.env.GOOGLE_CSE_KEY;
  const cx  = process.env.GOOGLE_CSE_CX;

  if (!key || !cx) return "N/A";

  // Query to extract business phone from snippets
  const query = `${businessName} ${state} phone number`;

  try {

    const res = await axios.get("https://www.googleapis.com/customsearch/v1", {
      params: {
        key,
        cx,
        q: query,
        num: 5
      }
    });

    const items = res.data.items || [];

    // Regex to pick up phone-like text
    const phoneRegex = /(?:\+1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;

    for (const item of items) {
      const snippet = item.snippet || "";
      const matches = snippet.match(phoneRegex);

      if (matches && matches.length > 0) {
        const clean = cleanPhone(matches[0]);
        if (clean !== "N/A") {
          return clean;
        }
      }
    }

    return "N/A";

  } catch (err) {
    return "N/A";
  }
};
