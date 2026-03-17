import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", {
  apiVersion: "2026-02-25.clover",
});

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const payload = await request.text();

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ received: false, reason: "missing signature or webhook secret" }, { status: 400 });
  }

  try {
    stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
    return Response.json({ received: true });
  } catch (error) {
    return Response.json({ received: false, error: error instanceof Error ? error.message : "Invalid webhook" }, { status: 400 });
  }
}