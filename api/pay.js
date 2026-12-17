module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { amount } = req.body || {};

  if (!amount || Number(amount) < 100) {
    return res.status(400).json({ message: 'Minimum deposit ₹100 hai' });
  }

  const SILKPAY_TOKEN = process.env.SILKPAY_TOKEN;

  if (!SILKPAY_TOKEN) {
    return res.status(500).json({ message: 'SILKPAY_TOKEN Vercel settings mein add nahi hai!' });
  }

  const merchantOrderNo = `ORD${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
  const host = req.headers.host;
  const notifyUrl = `https://${host}/api/notify`;

  try {
    const response = await fetch('https://api.silkpay.live/merchant/api/payin/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SILKPAY_TOKEN}`
      },
      body: JSON.stringify({
        merchantOrderNo,
        amount: Number(amount),
        notifyUrl
      })
    });

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ message: 'SilkPay API error: ' + error.message });
  }
};
