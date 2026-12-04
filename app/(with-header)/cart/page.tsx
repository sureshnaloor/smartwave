import { Metadata } from "next"
import CartItems from "@/components/cart/CartItems"
import { getUserPreferences } from "@/app/_actions/user-preferences"

export const metadata: Metadata = {
  title: "Shopping Cart | Smartwave",
  description: "View and manage your shopping cart",
}

export default async function CartPage() {
  const userPrefs = await getUserPreferences()
  const initialItems = (userPrefs.cart || []).map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    type: item.type,
    quantity: item.quantity,
    color: typeof item.color === "string" ? item.color : undefined,
    image: item.image,
    currency: item.currency,
  }))

  return (
    <div className="container mx-auto px-4 py-8">
      <CartItems initialItems={initialItems} />
    </div>
  )
}
