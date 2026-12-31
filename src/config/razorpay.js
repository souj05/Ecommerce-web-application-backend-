import crypto from 'crypto'

export async function razorpay (path, body) {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret, RAZORPAY_URL = 'https://api.razorpay.com/v1' } = process.env
  if (!id || !secret) throw Object.assign(new Error('Payments are not set up yet'), { status: 503 })
  const res = await fetch(RAZORPAY_URL + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw Object.assign(new Error((await res.json().catch(() => ({}))).error?.description || 'The payment service rejected the request'), { status: 502 })
  return res.json()
}

export function validSignature (orderId, paymentId, signature) {
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex')
  const given = Buffer.from(String(signature))
  return given.length === expected.length && crypto.timingSafeEqual(given, Buffer.from(expected))
}
