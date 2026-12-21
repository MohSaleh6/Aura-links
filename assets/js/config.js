/* ==========================================================================
   AURA PHARMACY — NFC LINKS PAGE · SETTINGS
   This is the ONLY file you need to edit to update the links.
   Any value left empty ("") shows as "قريباً · Soon" on the page
   and is not clickable, so the stand never leads to a broken link.
   ========================================================================== */
window.AURA_CONFIG = {
  /* Full profile links (must start with https://) */
  instagram: "", // e.g. "https://www.instagram.com/aura.pharmacy"
  facebook: "",  // e.g. "https://www.facebook.com/aura.pharmacy"

  /* Contact number used for Call + WhatsApp (not CliQ).
     Any format works: "0791234567", "+962791234567", "00962 79 123 4567" */
  phone: "00962794466606",

  /* CliQ (separate from the contact number above):
     a CliQ number (e.g. "0791234567") or alias (e.g. "AURAPHARMACY").
     Leave empty to show "قريباً · Soon". */
  cliq: "",
  cliqName: "Aura Pharmacy", // name shown under the CliQ number

  /* Message pre-filled when a customer opens WhatsApp (can be "") */
  whatsappMessage: "مرحباً صيدلية أورا 👋",

  /* Location */
  lat: 31.9784645,
  lng: 35.8779376,
  mapsUrl: "https://maps.app.goo.gl/vRraEFFJZ2DDdYAN8?g_st=ic",

  /* Main website (only saved inside the "Save contact" card) */
  website: "https://aura-pharmacy.pages.dev"
};
