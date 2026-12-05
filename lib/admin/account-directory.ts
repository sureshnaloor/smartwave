import { ObjectId } from "mongodb";
import { connectToDatabase } from "@/lib/mongodb";

const TRIAL_DAYS = 14;

export type DirectoryAccount = {
  email: string;
  name: string;
  company: string;
  registeredAt: string | null;
  access: string;
  payment: string;
  orderId: string;
  physicalCard: boolean;
  plan: string;
  reference: string;
  amount: string;
  currency: string;
  paidOn: string;
};

const PAID_ORDER_STATUSES = new Set([
  "payment_made",
  "payment_completed",
  "completed",
  "processing",
  "shipped",
  "delivered",
  "in_transit",
]);

const TRIED_STATUS = "Cart / tried to order";

function paymentSucceeded(payment: { paymentStatus?: string; status?: string }) {
  return payment.paymentStatus === "completed" || payment.status === "payment_completed";
}

function orderWasPaid(order: { status?: string; paymentId?: string }) {
  return PAID_ORDER_STATUSES.has(String(order.status || "")) || Boolean(order.paymentId);
}

export type DirectoryOrder = {
  email: string;
  name: string;
  orderId: string;
  orderedAt: string | null;
  status: string;
  paid: boolean;
  total: string;
  currency: string;
  items: string;
  paymentId: string;
  shipping: string;
  physicalCard: boolean;
  printStatus: string;
  access: string;
  plan: string;
  paidOn: string;
};

type Item = { type?: string; name?: string; productId?: string; quantity?: number; price?: number; currency?: string };
type Address = Record<string, unknown>;

function asDate(value: unknown): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function idDate(id: unknown): string | null {
  try {
    if (id instanceof ObjectId) return id.getTimestamp().toISOString();
    if (typeof id === "string" && ObjectId.isValid(id)) return new ObjectId(id).getTimestamp().toISOString();
  } catch {
    return null;
  }
  return null;
}

function accessLabel(digitalAccess: unknown, registeredAt: string | null) {
  if (digitalAccess === "perpetual") return "Enabled";
  if (!registeredAt) return "Trial";
  const days = Math.ceil((new Date(registeredAt).getTime() + TRIAL_DAYS * 86400000 - Date.now()) / 86400000);
  return days > 0 ? `Trial · ${days}d left` : "Trial ended";
}

function isPhysical(item: Item) {
  const type = String(item.type || "").toLowerCase();
  const id = String(item.productId || "").toLowerCase();
  const name = String(item.name || "").toLowerCase();
  if (type === "plan" || id.startsWith("plan_")) return false;
  return type.includes("card") || type.includes("nfc") || id.includes("card") || name.includes("card");
}

function itemLabel(items: Item[]) {
  return items
    .map((item) => {
      const qty = Number(item.quantity) > 1 ? ` ×${item.quantity}` : "";
      return `${item.name || item.productId || "Item"}${qty}`;
    })
    .filter(Boolean)
    .join(", ");
}

function addressLine(address: Address | null | undefined) {
  if (!address) return "";
  return ["fullName", "address", "addressLine1", "addressLine2", "city", "state", "postalCode", "country", "mobileNumber"]
    .map((key) => address[key])
    .filter((part) => typeof part === "string" && part.trim())
    .join(", ");
}

function emailKey(email: unknown) {
  return String(email || "").trim().toLowerCase();
}

async function loadSources() {
  const { db } = await connectToDatabase();
  const [users, profiles, prefs] = await Promise.all([
    db.collection("users").find({ email: { $type: "string", $ne: "" } }).project({ email: 1, name: 1, createdAt: 1 }).sort({ createdAt: -1 }).limit(1000).toArray(),
    db.collection("profiles").find({ userEmail: { $type: "string", $ne: "" } }).project({ userEmail: 1, name: 1, firstName: 1, lastName: 1, company: 1, createdAt: 1 }).toArray(),
    db.collection("userpreferences").find({ email: { $type: "string", $ne: "" } }).project({ email: 1, orders: 1, razorpayPayments: 1, digitalAccess: 1, createdAt: 1, cart: 1 }).toArray(),
  ]);
  return { users, profiles, prefs };
}

export async function listDirectory(): Promise<{ accounts: DirectoryAccount[]; orders: DirectoryOrder[]; freeAccounts: DirectoryAccount[] }> {
  const { users, profiles, prefs } = await loadSources();
  const profileByEmail = new Map(profiles.map((profile) => [emailKey(profile.userEmail), profile]));
  const prefsByEmail = new Map(prefs.map((pref) => [emailKey(pref.email), pref]));
  const userByEmail = new Map(users.map((user) => [emailKey(user.email), user]));

  const accounts: DirectoryAccount[] = users.map((user) => {
    const email = emailKey(user.email);
    const profile = profileByEmail.get(email);
    const pref = prefsByEmail.get(email);
    const registeredAt = asDate(user.createdAt) || asDate(profile?.createdAt) || idDate(user._id);
    const orders = Array.isArray(pref?.orders) ? pref.orders : [];
    const payments = Array.isArray(pref?.razorpayPayments) ? pref.razorpayPayments : [];
    const paidOrders = orders.filter(orderWasPaid);
    const paidPayments = payments.filter(paymentSucceeded);
    const latestOrder = [...paidOrders].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0];
    const latestPayment = [...paidPayments].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))[0];
    const tried = !latestOrder && !latestPayment && (orders.length > 0 || payments.length > 0 || (Array.isArray(pref?.cart) && pref.cart.length > 0));
    const items = (latestOrder?.items || latestPayment?.items || []) as Item[];
    const amountSource = latestOrder?.total ?? (latestPayment?.amount ? Number(latestPayment.amount) / 100 : "");
    const paidOnSource = asDate(latestOrder?.date) || asDate(latestPayment?.createdAt);
    const name = profile?.name || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || user.name || "";
    return {
      email,
      name: String(name),
      company: String(profile?.company || ""),
      registeredAt,
      access: accessLabel(pref?.digitalAccess, registeredAt),
      payment: latestOrder
        ? [latestOrder.status, latestOrder.total, latestOrder.id].filter((part) => part !== undefined && part !== "").join(" · ")
        : latestPayment
          ? [latestPayment.paymentStatus || latestPayment.status, latestPayment.orderId].filter(Boolean).join(" · ")
          : tried
            ? TRIED_STATUS
            : "No payment",
      orderId: String(latestOrder?.id || ""),
      physicalCard: items.some(isPhysical),
      plan: itemLabel(items),
      reference: String(latestOrder?.paymentId || latestPayment?.paymentId || latestPayment?.orderId || ""),
      amount: amountSource === "" || amountSource === undefined ? "" : String(amountSource),
      currency: String(items.find((item) => item.currency)?.currency || latestPayment?.currency || ""),
      paidOn: paidOnSource ? paidOnSource.slice(0, 10) : "",
    };
  }).sort((a, b) => String(b.registeredAt || "").localeCompare(String(a.registeredAt || "")));

  const orders: DirectoryOrder[] = [];
  for (const pref of prefs) {
    const email = emailKey(pref.email);
    const user = userByEmail.get(email);
    const profile = profileByEmail.get(email);
    const name = String(profile?.name || [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || user?.name || "");
    const registeredAt = asDate(user?.createdAt) || idDate(user?._id);
    const access = accessLabel(pref.digitalAccess, registeredAt);
    const stored = Array.isArray(pref.orders) ? pref.orders : [];
    const knownPayments = new Set(stored.map((order) => String(order.paymentId || "")));

    for (const order of stored) {
      const items = (order.items || []) as Item[];
      const paid = orderWasPaid(order);
      orders.push({
        email,
        name,
        orderId: String(order.id || ""),
        orderedAt: asDate(order.date || order.orderDate),
        status: paid ? String(order.status || "") : TRIED_STATUS,
        paid,
        total: order.total === undefined || order.total === null ? "" : String(order.total),
        currency: String(items.find((item) => item.currency)?.currency || ""),
        items: itemLabel(items),
        paymentId: String(order.paymentId || ""),
        shipping: addressLine(order.shippingAddress),
        physicalCard: items.some(isPhysical),
        printStatus: String(order.printStatus || ""),
        access,
        plan: itemLabel(items),
        paidOn: asDate(order.date || order.orderDate)?.slice(0, 10) || "",
      });
    }

    for (const payment of Array.isArray(pref.razorpayPayments) ? pref.razorpayPayments : []) {
      const paymentId = String(payment.paymentId || "");
      const paid = paymentSucceeded(payment);
      if (paid && paymentId && knownPayments.has(paymentId)) continue;
      const items = (payment.items || []) as Item[];
      orders.push({
        email,
        name,
        orderId: String(payment.originalOrderId || payment.orderId || ""),
        orderedAt: asDate(payment.createdAt),
        status: paid ? "payment_made" : TRIED_STATUS,
        paid,
        total: payment.amount ? String(Number(payment.amount) / 100) : "",
        currency: String(payment.currency || ""),
        items: itemLabel(items),
        paymentId,
        shipping: addressLine(payment.shippingDetails),
        physicalCard: items.some(isPhysical),
        printStatus: "",
        access,
        plan: itemLabel(items),
        paidOn: asDate(payment.createdAt)?.slice(0, 10) || "",
      });
    }
  }

  orders.sort((a, b) => String(b.orderedAt || "").localeCompare(String(a.orderedAt || "")));
  const paidEmails = new Set(orders.filter((order) => order.paid).map((order) => order.email));
  const freeAccounts = accounts.filter((account) => !paidEmails.has(account.email));
  return { accounts, orders, freeAccounts };
}

export async function markOrderPrinted(email: string, orderId: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !orderId) return { success: false as const, error: "Email and order are required." };
  const { db } = await connectToDatabase();
  const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const result = await db.collection("userpreferences").updateOne(
    { email: { $regex: `^${escaped}$`, $options: "i" }, "orders.id": orderId },
    { $set: { "orders.$.printStatus": "printed", "orders.$.printedAt": new Date(), updatedAt: new Date() } }
  );
  return { success: true as const, updated: result.modifiedCount > 0 };
}
