/**
 * Inquiry & Contact Configuration for Coach Utsav
 *
 * 1. WHATSAPP_CONTACT_NUMBER:
 *    Set to Coach Utsav's verified phone number with country code (digits only, no '+' or spaces).
 *    Example for India: "919876543210"
 *    Can also be provided via the VITE_WHATSAPP_NUMBER environment variable.
 *    Leave as empty string if not yet configured.
 *
 * 2. INQUIRY_API_ENDPOINT:
 *    Backend API or form service endpoint (e.g., Formspree, custom REST endpoint, serverless function).
 *    Can also be provided via the VITE_INQUIRY_API_ENDPOINT environment variable.
 *    If null, the form provides a documented integration fallback.
 */

export const INQUIRY_CONFIG = {
  // Verified WhatsApp phone number (digits only, including country code, e.g. "919876543210")
  whatsappNumber:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_NUMBER) || '',

  // API endpoint for submitting inquiry form data
  apiEndpoint:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_INQUIRY_API_ENDPOINT) || null,

  // Fallback direct contact email
  coachEmail: 'utsavsaini.work@gmail.com',

  // Prefilled WhatsApp message
  whatsappPrefillMessage: "Hi Utsav, I'm interested in coaching.",
};

/**
 * Constructs the wa.me URL using the verified number and prefilled message.
 * Returns null if the number is not configured or contains placeholder text.
 * @param {string|null} customMessage - Optional custom text to prefill
 * @returns {string|null} - Formatted wa.me URL or null
 */
export function getWhatsAppUrl(customMessage = null) {
  const number = (INQUIRY_CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
  if (!number || number.length < 8 || number.includes('PLACEHOLDER')) {
    return null;
  }
  const text = encodeURIComponent(customMessage || INQUIRY_CONFIG.whatsappPrefillMessage);
  return `https://wa.me/${number}?text=${text}`;
}

/**
 * Checks whether a verified WhatsApp phone number has been configured.
 * @returns {boolean}
 */
export function isWhatsAppConfigured() {
  const number = (INQUIRY_CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
  return Boolean(number && number.length >= 8 && !number.includes('PLACEHOLDER'));
}
