const PLANS = [
  { productId: "KvjNSul2k-VEtQNX6XijKg==", name: "Monthly Pro", days: 30 },
  { productId: "M1n4dwt5Mg2gJdXSxG1uaQ==", name: "6-Month Pass", days: 180 },
  { productId: "hJVltxsr13m8yxgP12xtoA==", name: "1-Year Pro", days: 365 }
];

const MAX_DEVICE_USES = 3;

async function checkAgainstPlan(plan, licenseKey, incrementUses) {
  const params = new URLSearchParams();
  params.append("product_id", plan.productId);
  params.append("license_key", licenseKey);
  params.append("increment_uses_count", incrementUses ? "true" : "false");

  const res = await fetch("https://api.gumroad.com/v2/licenses/verify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString()
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data || !data.success) return null;
  return { plan, data };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ valid: false, error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const licenseKey = (body.license_key || "").trim();
  const checkOnly = Boolean(body.check_only);

  if (!licenseKey || licenseKey.length < 8) {
    return res.status(400).json({ valid: false, error: "Please enter a valid license key." });
  }

  try {
    const results = await Promise.all(
      PLANS.map(plan => checkAgainstPlan(plan, licenseKey, !checkOnly))
    );
    const match = results.find(Boolean);

    if (!match) {
      return res.status(404).json({
        valid: false,
        error: "Invalid license key. Check your Gumroad receipt email or contact learningbyte010@gmail.com."
      });
    }

    const { plan, data } = match;
    const purchase = data.purchase || {};

    if (purchase.refunded || purchase.chargebacked) {
      return res.status(403).json({
        valid: false,
        expired: true,
        error: "This license key was refunded or cancelled."
      });
    }

    if (!checkOnly && typeof data.uses === "number" && data.uses > MAX_DEVICE_USES) {
      return res.status(403).json({
        valid: false,
        error: `This key reached the ${MAX_DEVICE_USES}-device activation limit. Contact learningbyte010@gmail.com for help.`
      });
    }

    const createdMs = Date.parse(purchase.created_at || purchase.sale_timestamp || new Date().toISOString());
    const expiresAt = createdMs + plan.days * 24 * 60 * 60 * 1000;
    const now = Date.now();

    if (now > expiresAt) {
      const expStr = new Date(expiresAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
      return res.status(403).json({
        valid: false,
        expired: true,
        plan: plan.name,
        expiresAt,
        error: `Your ${plan.name} plan expired on ${expStr}. Please renew to continue Pro.`
      });
    }

    const daysLeft = Math.max(1, Math.ceil((expiresAt - now) / (24 * 60 * 60 * 1000)));
    return res.status(200).json({
      valid: true,
      plan: plan.name,
      expiresAt,
      daysLeft
    });
  } catch (err) {
    return res.status(500).json({ valid: false, error: "Could not verify key right now. Please try again." });
  }
}
