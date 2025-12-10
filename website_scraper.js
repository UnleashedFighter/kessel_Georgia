const axios = require("axios");

function cleanPhone(phone) {
  if (!phone) return "N/A";

  // Reject garbage: decimals, scientific notation, non-digits
  if (phone.includes(".") || phone.includes("e")) return "N/A";

  // Extract digits only
  const digits = phone.replace(/\D/g, "");

  // Reject invalid lengths
  if (digits.length < 10 || digits.length > 11) return "N/A";

  // US numbers only
  let cleaned = digits;
  if (digits.length === 11 && digits.startsWith("1")) {
    cleaned = digits.substring(1);
  }

  // Reject bogus patterns
  const badPatterns = ["000", "111", "222", "333", "444", "555", "666", "777", "888", "999"];
  if (badPatterns.some(p => cleaned.startsWith(p))) return "N/A";

  // Format: (###) ###-####
  return `(${cleaned.substring(0,3)}) ${cleaned.substring(3,6)}-${cleaned.substring(6)}`;
}

module.exports = async function scrape(url) {
  if (!url) return { email: "N/A", phone: "N/A", html: null };

  try {
    if (!url.startsWith("http")) url = "https://" + url;

    const res = await axios.get(url, {
      timeout: 9000,
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const html = res.data.toLowerCase();

    const emailRegex = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
    const phoneRegex = /(?:\+1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;

    const email = (html.match(emailRegex) || [])[0] || "N/A";

    const rawPhone = (html.match(phoneRegex) || [])[0] || "N/A";
    const phone = cleanPhone(rawPhone);

    return { email, phone, html: res.data };

  } catch (e) {
    return { email: "N/A", phone: "N/A", html: null };
  }
};
