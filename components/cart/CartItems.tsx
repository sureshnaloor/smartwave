"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getUserPreferences, saveCart, saveOrder } from "@/app/_actions/user-preferences"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { ShoppingBag, Trash, Plus, Minus } from "lucide-react"
import Image from "next/image"
import { useCountry } from '@/context/CountryContext';
import { currencyConfig } from '@/lib/currencyConfig';
import { useCart } from '@/context/CartContext';
import { CheckoutFrame } from '@/components/checkout/CheckoutFrame';
import { LogoMark } from '@/components/Logo';

interface CartItem {
  productId: string
  name: string
  price: number
  type: string
  quantity: number
  color?: string
  image?: string
  currency?: string
}

// CartItem component integrated into CartItems
function CartItemRow({
  item,
  formatPrice,
  onUpdateQuantity,
  onRemove,
  processingQuantity
}: {
  item: CartItem
  formatPrice: (price: number) => string
  onUpdateQuantity: (id: string, quantity: number) => Promise<void>
  onRemove: (id: string) => Promise<void>
  processingQuantity: string | null
}) {
  const formattedPrice = formatPrice(item.price);
  const itemTotal = formatPrice(item.price * item.quantity);

  return (
    <Card key={item.productId} className="overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        {item.image && (
          <div className="relative h-48 sm:h-auto sm:w-48 flex-shrink-0">
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div className="flex-grow p-4 flex flex-col">
          <CardHeader className="p-0 pb-2">
            <CardTitle className="text-lg">{item.name}</CardTitle>
            <p className="text-sm font-medium">{formattedPrice}</p>
          </CardHeader>
          <CardContent className="p-0 flex-grow">
            <p className="text-sm text-gray-500">
              {item.color && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 mr-2">
                  {item.color}
                </span>
              )}
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {item.type}
              </span>
            </p>
          </CardContent>
          <CardFooter className="p-0 pt-4 flex flex-wrap justify-between gap-4">
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-r-none"
                onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                disabled={processingQuantity === item.productId || item.quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => onUpdateQuantity(item.productId, parseInt(e.target.value) || 1)}
                className="h-8 w-12 rounded-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                disabled={processingQuantity === item.productId}
              />
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-l-none"
                onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                disabled={processingQuantity === item.productId}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium">{itemTotal}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemove(item.productId)}
                disabled={processingQuantity === item.productId}
              >
                <Trash className="h-4 w-4" />
              </Button>
            </div>
          </CardFooter>
        </div>
      </div>
    </Card>
  );
}

export default function CartItems({ initialItems }: { initialItems?: CartItem[] }) {
  const router = useRouter()
  const { selectedCountry } = useCountry();
  const { refreshCart } = useCart();
  const hasInitialItems = initialItems !== undefined
  const [cartItems, setCartItems] = useState<CartItem[]>(initialItems ?? [])
  const [loading, setLoading] = useState(!hasInitialItems)
  const [processingQuantity, setProcessingQuantity] = useState<string | null>(null)
  const [processingCheckout, setProcessingCheckout] = useState(false)

  const fetchCart = async (showSpinner: boolean) => {
    try {
      if (showSpinner) setLoading(true)
      const userPrefs = await getUserPreferences()
      if (userPrefs?.cart) {
        setCartItems(userPrefs.cart as CartItem[])
      }
    } catch (error) {
      // console.error("Failed to load cart:", error)
      if (showSpinner) toast.error("Failed to load your cart. Please try again.")
    } finally {
      if (showSpinner) setLoading(false)
    }
  }

  useEffect(() => {
    if (!hasInitialItems) {
      void fetchCart(true);
    }
    router.prefetch("/checkout/address?source=cart");
  }, []);

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    try {
      setProcessingQuantity(itemId)

      if (newQuantity < 1) {
        newQuantity = 1
      }

      const previousCart = cartItems
      const updatedCart = cartItems.map(item =>
        item.productId === itemId ? { ...item, quantity: newQuantity } : item
      )
      setCartItems(updatedCart)

      const result = await saveCart(updatedCart)
      if (!result.success) {
        setCartItems(previousCart)
        throw new Error(result.error || "Failed to update cart")
      }

      void refreshCart()
    } catch (error) {
      // console.error("Failed to update cart:", error)
      toast.error("Failed to update cart. Please try again.")

      // Refresh cart state from server in case of error
      void fetchCart(false)
    } finally {
      setProcessingQuantity(null)
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    try {
      setProcessingQuantity(itemId)

      const previousCart = cartItems
      const updatedCart = cartItems.filter(item => item.productId !== itemId)
      setCartItems(updatedCart)

      const result = await saveCart(updatedCart)
      if (!result.success) {
        setCartItems(previousCart)
        throw new Error(result.error || "Failed to remove item")
      }

      void refreshCart()
    } catch (error) {
      // console.error("Failed to remove item:", error)
      toast.error("Failed to remove item. Please try again.")

      // Refresh cart state from server in case of error
      void fetchCart(false)
    } finally {
      setProcessingQuantity(null)
    }
  }
  // Format price based on currency
  const formatPrice = (price: number): string => {
    const currencyData = currencyConfig[selectedCountry.currency] || currencyConfig.INR;
    return currencyData.position === 'before'
      ? `${currencyData.symbol}${price.toFixed(2)}`
      : `${price.toFixed(2)} ${currencyData.symbol}`;
  };

  const isDigitalOnly = cartItems.length > 0 && cartItems.every(item => item.type === 'plan');

  const handleConfirmCart = async () => {
    try {
      setProcessingCheckout(true);

      if (!cartItems.length) {
        toast.error("Your cart is empty");
        return;
      }

      router.push(`/checkout/address?source=cart`);
    } catch (error) {
      toast.error("Failed to proceed. Please try again.");
    } finally {
      setProcessingCheckout(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 w-full items-center justify-center" role="status" aria-label="Loading">
        <div className="animate-pulse">
          <LogoMark size={48} />
        </div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12">
            <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-base font-medium mb-1 text-slate-900 dark:text-white">Your cart is empty</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">Add items to your cart to proceed to checkout</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <CheckoutFrame
      step="product"
      items={cartItems}
      title="Your cart"
      footer={
        <button
          type="button"
          onClick={handleConfirmCart}
          disabled={processingCheckout || !cartItems.length}
          className="checkout-next ml-auto h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {processingCheckout ? "Saving" : "Next"}
        </button>
      }
    >
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Confirm the quantity and price, then continue to your details.</p>
      <div className="space-y-3">
        {cartItems.map((item) => (
          <div key={item.productId} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-medium text-slate-900 dark:text-white">{item.name}</h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {item.color ? `${item.color} · ` : ""}
                {formatPrice(item.price)} each
              </p>
            </div>
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-r-none border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
                onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                disabled={processingQuantity === item.productId || item.quantity <= 1}
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <Input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => handleUpdateQuantity(item.productId, parseInt(e.target.value) || 1)}
                className="h-8 w-12 rounded-none border-slate-300 bg-white text-center text-sm text-slate-900 dark:border-white/15 dark:bg-transparent dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                disabled={processingQuantity === item.productId}
              />
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-l-none border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
                onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                disabled={processingQuantity === item.productId}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <button
              type="button"
              onClick={() => handleRemoveItem(item.productId)}
              disabled={processingQuantity === item.productId}
              className="text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-300"
              aria-label="Remove item"
            >
              <Trash className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      {isDigitalOnly && selectedCountry.code === "IN" && (
        <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-300">Early bird pricing is included on applicable digital plans.</p>
      )}
    </CheckoutFrame>
  )
}
