import axios from 'axios';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export const createCheckoutSession = async (email, amount, planName) => {
  try {
    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email,
        amount: amount * 100, // Paystack uses kobo (cents)
        metadata: { planName },
        callback_url: `${process.env.FRONTEND_URL}/billing/success`
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data.data.authorization_url;
  } catch (error) {
    console.error('Paystack Session Error:', error.response?.data || error.message);
    throw new Error('Failed to initialize Paystack transaction');
  }
};

export const verifyTransaction = async (reference) => {
  try {
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`
        }
      }
    );
    return response.data.data;
  } catch (error) {
    console.error('Paystack Verification Error:', error.response?.data || error.message);
    return null;
  }
};

export const handlePaystackWebhook = (payload, signature) => {
  // In a real app, verify signature using crypto.createHmac
  const event = payload.event;
  
  if (event === 'charge.success') {
    const { email, metadata } = payload.data;
    console.log(`[PAYSTACK] Payment successful for ${email}, Plan: ${metadata.planName}`);
    // Update DB: Organization plan status
  }
  
  return { status: 'success' };
};
