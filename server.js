// server.js

import express from "express";
import Stripe from "stripe";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";

dotenv.config();

const app = express();

/**
 * IMPORTANT:
 * Stripe webhook requires raw body.
 * So we apply bodyParser conditionally.
 */
app.use(
  "/webhook",
  bodyParser.raw({ type: "application/json" })
);

app.use(express.json());
app.use(cors());

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * -----------------------------
 * 1️⃣ Health Check API
 * -----------------------------
 */
app.get("/", (req, res) => {
  res.send("Stripe Payment Server is running 🚀");
});

/**
 * -----------------------------
 * 2️⃣ Create Payment Intent
 * -----------------------------
 * Called from React frontend
 */
app.post("/create-payment-intent", async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ error: "Amount is required" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to smallest currency unit
      currency: "usd",
      payment_method_types: ["card"],
    });

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Payment Intent Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * -----------------------------
 * 3️⃣ Stripe Webhook
 * -----------------------------
 * Used to verify payment securely
 */
app.post("/webhook", (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook Error:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle event types
  switch (event.type) {
    case "payment_intent.succeeded":
      const paymentIntent = event.data.object;
      console.log("✅ Payment successful:", paymentIntent.id);
      // TODO: Save to DB / Activate order / Send email
      break;

    case "payment_intent.payment_failed":
      console.log("❌ Payment failed");
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

/**
 * -----------------------------
 * 4️⃣ Start Server
 * -----------------------------
 */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});