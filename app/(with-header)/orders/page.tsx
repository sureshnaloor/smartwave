import { Metadata } from "next"
import OrderItems from "@/components/order/OrderItems"

export const metadata: Metadata = {
  title: "Your Orders | Smartwave",
  description: "View your order history",
}

export default function OrdersPage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-xl font-semibold mb-6 text-slate-900">Your orders</h1>
      <OrderItems />
    </div>
  )
} 