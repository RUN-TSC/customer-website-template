// Twilio REST API helper utility

import { businessName, principalName, businessPhone } from '#/config/brand'

export async function sendTwilioSms(params: { to: string; body: string; from?: string }) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID || 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  const apiKey = process.env.TWILIO_API_KEY || 'SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  const apiSecret = process.env.TWILIO_API_SECRET || 'your_api_secret_here'
  const defaultFrom = process.env.TWILIO_PHONE_NUMBER || '+61400000000'

  const fromNumber = params.from || defaultFrom

  const formData = new URLSearchParams()
  formData.append('To', params.to)
  formData.append('From', fromNumber)
  formData.append('Body', params.body)

  const authHeader = 'Basic ' + Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')

  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error('[sendTwilioSms] Twilio API error:', res.status, errText)
      return { success: false, error: errText }
    }

    const data = (await res.json()) as Record<string, unknown>
    return { success: true, sid: data.sid }
  } catch (err) {
    console.error('[sendTwilioSms] Failed to dispatch SMS:', err)
    return { success: false, error: String(err) }
  }
}

/**
 * Speed-to-lead auto responder sent to first-time callers within seconds.
 */
export async function sendSpeedToLeadSms(clientPhone: string) {
  const body =
    `Hi, thanks for calling ${businessName}. ${principalName} has received your enquiry and will call you back shortly.\n\n` +
    `Feel free to reply with any loan details, property purchase price, or questions here in the meantime.`

  return sendTwilioSms({ to: clientPhone, body })
}

/**
 * Lead briefing text sent directly to the principal's mobile.
 */
export async function sendPrincipalLeadAlert(lead: {
  name?: string
  phone: string
  scenario?: string
  source?: string
}) {
  const principalNumber = process.env.PRINCIPAL_DIRECT_PHONE_NUMBER || '+61400000000'
  const body =
    `📋 [New ${businessName} Lead: ${lead.name || 'Caller'}]\n` +
    `📞 Phone: ${lead.phone}\n` +
    `💬 Scenario: ${lead.scenario || 'New enquiry'}\n` +
    `🏷️ Source: ${lead.source || 'Phone Call'}\n\n` +
    `👉 Reply directly to this text to SMS the client from ${businessPhone}.`

  return sendTwilioSms({ to: principalNumber, body })
}
