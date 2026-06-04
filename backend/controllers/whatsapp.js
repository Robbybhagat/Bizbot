const FAQ = require('../models/FAQ');
const Order = require('../models/Order');
const Lead = require('../models/Lead');
const Business = require('../models/Business');
const { OpenAI } = require('openai');
const twilio = require('twilio');

// Helper to check if string contains booking intent
const isBookingIntent = (text) => {
  const keywords = ['book', 'appointment', 'reserve', 'schedule', 'booking', 'slot', 'meet', 'visit'];
  return keywords.some(kw => text.toLowerCase().includes(kw));
};

// Helper to check if string contains order intent
const isOrderIntent = (text) => {
  const keywords = ['order', 'track', 'delivery', 'shipping', 'status', 'package', 'purchase'];
  return keywords.some(kw => text.toLowerCase().includes(kw));
};

// Core reply generator logic
const generateReply = async (business, messageText, customerPhone) => {
  const text = messageText.trim().toLowerCase();

  // 1. Capture/Update Lead
  try {
    let lead = await Lead.findOne({ businessId: business._id, phone: customerPhone });
    if (!lead) {
      await Lead.create({
        businessId: business._id,
        name: `WhatsApp Customer (${customerPhone.slice(-4)})`,
        phone: customerPhone,
        source: 'whatsapp',
        interest: text.length > 50 ? text.slice(0, 50) + '...' : text,
        status: 'new',
        notes: `First message: "${messageText}"`,
      });
    } else {
      lead.notes += `\n[${new Date().toLocaleDateString()}]: "${messageText}"`;
      await lead.save();
    }
  } catch (err) {
    console.error('Lead capture warning:', err.message);
  }

  // 2. Check Order Status Lookup Heuristics
  // e.g. "status 65d77bf..." or "status 12345"
  if (text.startsWith('status ')) {
    const orderId = text.substring(7).trim();
    if (orderId.match(/^[0-9a-fA-F]{24}$/)) { // Valid ObjectId
      try {
        const order = await Order.findOne({ businessId: business._id, _id: orderId });
        if (order) {
          const itemsList = order.items.map(i => `${i.name} (x${i.qty})`).join(', ');
          return `📦 Order Status:\nID: ${order._id}\nStatus: *${order.status.toUpperCase()}*\nItems: ${itemsList}\nTotal: $${order.total.toFixed(2)}`;
        }
      } catch (err) {
        console.error('Order status lookup error:', err);
      }
    }
    return `🔍 Order not found. Make sure you entered a valid 24-character Order ID. Format: "status <order-id>".`;
  }

  // 3. Search FAQ Collection for keyword matches
  try {
    const faqs = await FAQ.find({ businessId: business._id, isActive: true });
    for (const faq of faqs) {
      const match = faq.keywords.some(keyword => text.includes(keyword.toLowerCase()));
      if (match) {
        // Increment FAQ hits
        faq.hitCount = (faq.hitCount || 0) + 1;
        await faq.save();
        return faq.answer;
      }
    }
  } catch (err) {
    console.error('FAQ search error:', err);
  }

  // 4. Intent detection for booking instructions
  if (isBookingIntent(text)) {
    return `📅 *Appointment Booking at ${business.name}*\nTo schedule a booking, please reply with the following details:\n1. Your Full Name\n2. Date & Time (e.g., Tomorrow at 2 PM)\n3. Service requested\n\nAlternatively, you can contact us directly or book in person during operational hours (${business.hours}).`;
  }

  // 5. Intent detection for order tracking instructions
  if (isOrderIntent(text)) {
    return `🛒 *Order Tracking at ${business.name}*\nTo track your order, please reply with: *"status <order-id>"* (e.g. status 65c92b21c43f...).\n\nYou can find your Order ID on your receipt.`;
  }

  // 6. OpenAI GPT-3.5 reply
  const apiKey = business.openaiKey || process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const openai = new OpenAI({ apiKey });
      const systemPrompt = `You are an AI assistant for "${business.name}", a "${business.type}" business.
Our address: ${business.address || 'Not specified'}.
Operational Hours: ${business.hours || '9:00 AM - 6:00 PM'}.
Business Phone: ${business.phone || 'Not specified'}.

Be polite, helpful, and concise. Keep answers short (under 3 sentences) suitable for WhatsApp.
If asked to book an appointment or track an order, guide the customer to use booking keywords ("book appointment") or status lookup ("status <orderId>").`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: messageText }
        ],
        max_tokens: 150,
        temperature: 0.7,
      });

      return response.choices[0].message.content.trim();
    } catch (err) {
      console.error('OpenAI API error, falling back to heuristic response:', err.message);
    }
  }

  // Heuristic/Template fallback response if keys are missing or API fails
  return `🤖 Hello! Welcome to *${business.name}* (Type: ${business.type}). 
We are open ${business.hours}. 

I am our automated WhatsApp assistant. You can:
👉 Ask questions about our services.
👉 Reply *"book"* to schedule an appointment.
👉 Reply *"status <order-id>"* to track your order.

How can I help you today?`;
};

// @desc    Receive incoming WhatsApp message from Twilio
// @route   POST /api/whatsapp/webhook/:businessId
// @access  Public
exports.receiveMessage = async (req, res) => {
  try {
    const { businessId } = req.params;
    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).send('Business not found');
    }

    const { From, Body } = req.body;
    const customerPhone = From ? From.replace('whatsapp:', '') : 'Unknown';
    const messageText = Body || '';

    // Generate AI response
    const replyText = await generateReply(business, messageText, customerPhone);

    // Build Twilio TwiML response
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(replyText);

    res.writeHead(200, { 'Content-Type': 'text/xml' });
    res.end(twiml.toString());
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Internal Server Error');
  }
};

// @desc    Simulate incoming WhatsApp message (Dashboard Simulator)
// @route   POST /api/whatsapp/simulate
// @access  Private
exports.simulateMessage = async (req, res) => {
  try {
    const { messageText, customerPhone } = req.body;

    if (!messageText || !customerPhone) {
      return res.status(400).json({ success: false, message: 'Please provide message and customer phone' });
    }

    const business = await Business.findById(req.user.businessId);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    // Generate AI response
    const replyText = await generateReply(business, messageText, customerPhone);

    res.status(200).json({
      success: true,
      reply: replyText,
    });
  } catch (error) {
    console.error('Simulator error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send outbound WhatsApp message (Manual send from Dashboard)
// @route   POST /api/whatsapp/send
// @access  Private
exports.sendMessage = async (req, res) => {
  try {
    const { to, body } = req.body;

    if (!to || !body) {
      return res.status(400).json({ success: false, message: 'Please provide recipient phone number and message body' });
    }

    const business = await Business.findById(req.user.businessId);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    const twilioSid = business.twilioSid || process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = business.twilioToken || process.env.TWILIO_AUTH_TOKEN;
    const whatsappNum = business.whatsappNumber || process.env.TWILIO_PHONE_NUMBER;

    if (!twilioSid || !twilioToken || !whatsappNum) {
      return res.status(400).json({
        success: false,
        message: 'Twilio configurations are missing. Please complete them in Settings.',
      });
    }

    const client = twilio(twilioSid, twilioToken);
    
    // Format recipient phone number for WhatsApp
    const recipient = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    const sender = whatsappNum.startsWith('whatsapp:') ? whatsappNum : `whatsapp:${whatsappNum}`;

    const message = await client.messages.create({
      body,
      from: sender,
      to: recipient,
    });

    res.status(200).json({
      success: true,
      messageSid: message.sid,
    });
  } catch (error) {
    console.error('Twilio Send error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
