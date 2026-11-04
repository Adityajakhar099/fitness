import crypto from 'crypto';

export const COACH_WHATSAPP_NUMBER = process.env.VITE_WHATSAPP_NUMBER || '919509974900';

/**
 * Generates a unique, professional Order Reference ID.
 */
export function generateOrderId() {
  const year = new Date().getFullYear();
  const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ORD-${year}-${randomHex}`;
}

/**
 * Formats a verified WhatsApp notification message for Coach Utsav.
 */
export function formatOrderWhatsAppMessage(order) {
  const dateStr = new Date(order.paid_at || order.created_at).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return [
    `🔥 *NEW COACHING ORDER CONFIRMED*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Order Reference:* ${order.id}`,
    `*Status:* ✅ VERIFIED & PAID`,
    ``,
    `*Program:* ${order.program_name}`,
    `*Amount Paid:* ${order.charged_currency} ${order.charged_amount.toLocaleString()}`,
    `*Billing Period:* ${order.billing_period}`,
    `*Base Plan:* ${order.base_currency} ${order.base_price}`,
    ``,
    `*Client Profile:*`,
    `• Name: ${order.client_name}`,
    `• WhatsApp: ${order.client_phone}`,
    `• Email: ${order.client_email}`,
    ``,
    `*Gateway:* ${order.gateway_name}`,
    `*Payment ID:* ${order.gateway_payment_id || 'N/A'}`,
    `*Time:* ${dateStr} IST`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `_Antigravity Fitness Cloud Engine_`,
  ].join('\n');
}

/**
 * Generates direct wa.me link with prefilled order notification.
 */
export function generateWhatsAppUrl(order) {
  const text = encodeURIComponent(formatOrderWhatsAppMessage(order));
  const phone = COACH_WHATSAPP_NUMBER.replace(/\D/g, '');
  return `https://wa.me/${phone}?text=${text}`;
}

/**
 * Dispatches notification to Coach Utsav's configured WhatsApp number.
 * If external API credentials are provided, calls the API; otherwise logs clearly and returns wa.me url.
 */
export async function dispatchWhatsAppNotification(order) {
  const message = formatOrderWhatsAppMessage(order);
  const waUrl = generateWhatsAppUrl(order);

  // Check if WhatsApp Cloud API is configured
  const apiToken = process.env.WHATSAPP_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (apiToken && phoneId) {
    try {
      const response = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: COACH_WHATSAPP_NUMBER.replace(/\D/g, ''),
          type: 'text',
          text: { body: message },
        }),
      });

      if (response.ok) {
        return { success: true, channel: 'cloud-api', message, waUrl };
      }
    } catch (err) {
      console.error('[WhatsApp Cloud API Error]:', err.message);
    }
  }

  // Graceful fallback: verified direct URL and console audit log
  console.log('--------------------------------------------------');
  console.log(`[WhatsApp Notification Log for ${COACH_WHATSAPP_NUMBER}]:`);
  console.log(message);
  console.log('--------------------------------------------------');

  return { success: true, channel: 'direct-link-and-log', message, waUrl };
}
