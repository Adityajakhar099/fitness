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
  // Verified WhatsApp phone number for Coach Utsav (+91 95099 74900)
  whatsappNumber:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_NUMBER) || '919509974900',

  // API endpoint for submitting inquiry form data
  apiEndpoint:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_INQUIRY_API_ENDPOINT) || null,

  // Fallback direct contact email
  coachEmail: 'utsavsaini.work@gmail.com',

  // Prefilled WhatsApp message
  whatsappPrefillMessage: "Hi Utsav, I'm interested in coaching!",
};

/**
 * Formats a coaching inquiry into Coach Utsav's standard WhatsApp message structure.
 * @param {Object} data
 * @param {string} data.name - Visitor's name
 * @param {string} data.whatsapp - Visitor's WhatsApp number with country code
 * @param {string} [data.email] - Optional visitor email
 * @param {string} data.program - Selected coaching program
 * @param {string} data.goal - Fitness goal / transformation objective
 * @returns {string} Formatted raw message string
 */
export function formatInquiryMessage({ name = '', whatsapp = '', email = '', program = '', goal = '' }) {
  const cleanEmail = email && email.trim() ? email.trim() : 'Not provided';
  return [
    "Hi Utsav, I'm interested in coaching!",
    "",
    "*New Coaching Inquiry*",
    "",
    `Name: ${name.trim()}`,
    `WhatsApp: ${whatsapp.trim()}`,
    `Email: ${cleanEmail}`,
    `Selected Program: ${program.trim()}`,
    `Fitness Goal: ${goal.trim()}`,
    "",
    "Please contact me to discuss the next steps.",
  ].join('\n');
}

/**
 * Constructs the wa.me URL using the verified number and prefilled message.
 * Returns null if the number is not configured or contains placeholder text.
 * @param {string|null} customMessage - Optional raw custom text to prefill (will be URL-encoded)
 * @returns {string|null} - Formatted wa.me URL or null
 */
export function getWhatsAppUrl(customMessage = null) {
  const number = (INQUIRY_CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
  if (!number || number.length < 8 || number.includes('PLACEHOLDER')) {
    return null;
  }
  const messageText = customMessage !== null ? customMessage : INQUIRY_CONFIG.whatsappPrefillMessage;
  return `https://wa.me/${number}?text=${encodeURIComponent(messageText)}`;
}

/**
 * Checks whether a verified WhatsApp phone number has been configured.
 * @returns {boolean}
 */
export function isWhatsAppConfigured() {
  const number = (INQUIRY_CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
  return Boolean(number && number.length >= 8 && !number.includes('PLACEHOLDER'));
}
