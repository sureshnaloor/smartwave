'use client'

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createOrder, verifyPayment, keepCartAfterUnpaidAttempt } from '@/app/_actions/paymentrazorpay';
import { getUserPreferences } from '@/app/_actions/user-preferences';
import { toast } from 'sonner';
import type { ShippingAddress } from '@/app/_actions/user-preferences';
import { useCart } from "@/context/CartContext";
import { CheckoutFrame, CHECKOUT_ADDRESS_KEY, CHECKOUT_COUPON_KEY } from "@/components/checkout/CheckoutFrame";
import { LogoMark } from "@/components/Logo";
import { checkoutBreakdown, checkoutItemLabel, checkoutSubtotal } from "@/lib/checkout-totals";
import { useCountry } from "@/context/CountryContext";

interface OrderItem {
  type: string;
  price: number;
  quantity: number;
  name?: string;
  productId?: string;
  color?: string;
}

export default function Checkout({
  cartItems,
  orderId,
  initialAddresses = [],
  initialEmail = "",
}: {
  cartItems: OrderItem[];
  orderId?: string;
  initialAddresses?: ShippingAddress[];
  initialEmail?: string;
}) {
  const [isPhysicalGoods, setIsPhysicalGoods] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<ShippingAddress | null>(
    () => initialAddresses.find((address) => address.isDefault) || initialAddresses[0] || null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string>(initialEmail);
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const router = useRouter();
  const { selectedCountry } = useCountry();
  const { refreshCart } = useCart();

  const fetchAddresses = useCallback(async () => {
    try {
      const userPrefs = await getUserPreferences();
      if (userPrefs.success) {
        setUserEmail((userPrefs as { email?: string }).email || initialEmail);
        const addresses = userPrefs.shippingAddresses || [];

        if (addresses.length > 0) {
          const storedId = typeof window !== "undefined" ? sessionStorage.getItem(CHECKOUT_ADDRESS_KEY) : null;
          const stored = storedId ? addresses.find((address) => address.id === storedId) : undefined;
          setSelectedAddress(stored || addresses.find(a => a.isDefault) || addresses[0]);
        }

        return addresses;
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Failed to load user data');
    } finally {
      setIsDataLoading(false);
    }
    return [];
  }, [initialEmail]);

  useEffect(() => {
    // Check for physical items (cards)
    const hasPhysicalItems = cartItems.some(item =>
      item.type.toLowerCase().includes('card') && !item.type.toLowerCase().includes('edit')
    );
    setIsPhysicalGoods(hasPhysicalItems);

    void fetchAddresses();
    router.prefetch(orderId ? "/orders" : "/checkout/review?source=cart");
    const storedCoupon = sessionStorage.getItem(CHECKOUT_COUPON_KEY);
    if (storedCoupon) {
      try {
        const parsed = JSON.parse(storedCoupon) as { code?: string; percent?: number };
        if (parsed.code && parsed.percent) setCoupon({ code: parsed.code, percent: parsed.percent });
      } catch {
        sessionStorage.removeItem(CHECKOUT_COUPON_KEY);
      }
    }
  }, [cartItems, fetchAddresses]);

  const handlePayment = async () => {
    if (isPhysicalGoods && !selectedAddress) {
      toast.error("Please go back and select a shipping address");
      router.push('/checkout/address?source=cart');
      return;
    }

    try {
      setIsLoading(true);

      const subtotal = checkoutSubtotal(cartItems);
      const totals = checkoutBreakdown(subtotal, selectedCountry.currency, coupon?.percent || 0);

      const formData = new FormData();
      formData.append('data', JSON.stringify({
        cartItems,
        amount: totals.total,
        shippingDetails: isPhysicalGoods ? selectedAddress : null,
        email: userEmail,
        orderId,
        couponCode: coupon?.code,
      }));

      const response = await createOrder(formData);

      if (response.error) {
        throw new Error(response.error);
      }

      let paymentFinished = false;
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: response.amount,
        currency: response.currency,
        name: 'Smartwave',
        description: cartItems.map((item) => checkoutItemLabel(item)).join(", "),
        order_id: response.id,
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            // Create form data for verification
            const formData = new FormData();
            formData.append('data', JSON.stringify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            }));

            const result = await verifyPayment(formData);

            if (result.success) {
              paymentFinished = true;
              toast.success('Payment successful!');
              await refreshCart();
              router.push(`/order-success?orderId=${result.finalOrderId || result.orderId}`);
            } else {
              paymentFinished = true;
              await keepCartAfterUnpaidAttempt(response.razorpay_order_id);
              await refreshCart();
              throw new Error(result.error || 'Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: selectedAddress?.fullName || '',
          email: userEmail,
          contact: selectedAddress?.mobileNumber || ''
        },
        notes: {
          shipping_address: isPhysicalGoods && selectedAddress ?
            `${selectedAddress.fullName}, ${selectedAddress.addressLine1}${selectedAddress.addressLine2 ? ', ' + selectedAddress.addressLine2 : ''}, ${selectedAddress.city}, ${selectedAddress.state}, ${selectedAddress.country} - ${selectedAddress.postalCode}` :
            'Digital Product',
          order_type: isPhysicalGoods ? 'Physical' : 'Digital'
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: async () => {
            if (paymentFinished) return;
            paymentFinished = true;
            await keepCartAfterUnpaidAttempt(response.id);
            await refreshCart();
            toast.message('Payment was not completed. Your cart is still saved.');
          },
        },
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.on('payment.failed', async () => {
        if (paymentFinished) return;
        paymentFinished = true;
        await keepCartAfterUnpaidAttempt(response.id);
        await refreshCart();
        toast.error('Payment was not completed. Your cart is still saved.');
      });
      paymentObject.open();
    } catch (error) {
      console.error('Payment initialization failed:', error);
      toast.error('Failed to initialize payment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.push(orderId ? '/orders' : '/checkout/review?source=cart');
  };

  if (isDataLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center" role="status" aria-label="Loading">
        <div className="animate-pulse">
          <LogoMark size={48} />
        </div>
      </div>
    );
  }

  return (
    <CheckoutFrame
      step="payment"
      items={cartItems}
      discountPercent={coupon?.percent || 0}
      couponCode={coupon?.code}
      title="Payment"
      footer={
        <>
          <button type="button" onClick={handleBack} className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 dark:border-white/15 dark:bg-transparent dark:text-slate-200">
            Back
          </button>
          <button
            type="button"
            onClick={handlePayment}
            disabled={isLoading || !selectedAddress}
            className="checkout-next h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isLoading ? "Opening payment" : "Pay now"}
          </button>
        </>
      }
    >
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
        Confirm the delivery details, then pay. The amount in the summary is what will be charged.
      </p>
      {selectedAddress && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-white/10 dark:bg-white/5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{isPhysicalGoods ? "Shipping address" : "Billing details"}</p>
          <p className="mt-1 font-medium text-slate-900 dark:text-white">{selectedAddress.fullName}</p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {selectedAddress.addressLine1}
            {selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ""}
            <br />
            {selectedAddress.city}, {selectedAddress.state} {selectedAddress.postalCode}
            <br />
            {selectedAddress.country}
            <br />
            {selectedAddress.mobileNumber}
          </p>
          <button type="button" onClick={() => router.push("/checkout/address?source=cart")} className="mt-3 text-xs font-medium text-blue-700 dark:text-blue-300">
            Change address
          </button>
        </div>
      )}
    </CheckoutFrame>
  );
}