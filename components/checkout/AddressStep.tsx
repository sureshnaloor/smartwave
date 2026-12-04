'use client'

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getUserPreferences } from '@/app/_actions/user-preferences';
import { toast } from 'sonner';
import AddressForm from '@/components/shipping/AddressForm';
import { Plus, Pencil, ArrowLeft } from 'lucide-react';
import type { ShippingAddress } from '@/app/_actions/user-preferences';
import { CheckoutFrame, CHECKOUT_ADDRESS_KEY } from '@/components/checkout/CheckoutFrame';
import { LogoMark } from '@/components/Logo';
import type { CheckoutLine } from '@/lib/checkout-totals';

interface AddressStepProps {
  isPhysicalGoods: boolean;
  items: CheckoutLine[];
  initialAddresses?: ShippingAddress[];
}

function pickAddress(addresses: ShippingAddress[], preferId?: string | null) {
  if (preferId) {
    const match = addresses.find((address) => address.id === preferId);
    if (match) return match;
  }
  return addresses.find((address) => address.isDefault) || addresses[0] || null;
}

export default function AddressStep({ isPhysicalGoods, items, initialAddresses = [] }: AddressStepProps) {
  const [shippingAddresses, setShippingAddresses] = useState<ShippingAddress[]>(initialAddresses);
  const [selectedAddress, setSelectedAddress] = useState<ShippingAddress | null>(() => pickAddress(initialAddresses));
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<ShippingAddress | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const router = useRouter();

  const fetchAddresses = useCallback(async (prefer: "newest" | string | false = false) => {
    try {
      const userPrefs = await getUserPreferences();
      if (userPrefs.success) {
        const addresses = userPrefs.shippingAddresses || [];
        setShippingAddresses(addresses);

        if (prefer === "newest" && addresses.length > 0) {
          setSelectedAddress(addresses[addresses.length - 1]);
        } else if (typeof prefer === "string") {
          const match = addresses.find((address) => address.id === prefer);
          if (match) setSelectedAddress(match);
        } else {
          const storedId = typeof window !== "undefined" ? sessionStorage.getItem(CHECKOUT_ADDRESS_KEY) : null;
          setSelectedAddress((current) => current || pickAddress(addresses, storedId));
        }

        setShowAddressForm(false);
        setEditingAddress(null);
        return addresses;
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Failed to load user data');
    } finally {
      setIsDataLoading(false);
    }
    return [];
  }, []);

  useEffect(() => {
    const storedId = sessionStorage.getItem(CHECKOUT_ADDRESS_KEY);
    if (storedId) {
      setSelectedAddress((current) => pickAddress(shippingAddresses, storedId) || current);
    }
    void fetchAddresses();
    router.prefetch("/checkout/review?source=cart");
    router.prefetch("/cart");
  }, [fetchAddresses, router]);

  const handleAddressSelect = (address: ShippingAddress) => {
    setSelectedAddress(address);
    setShowAddressForm(false);
  };

  const handleConfirm = async () => {
    if (isPhysicalGoods && !selectedAddress) {
      toast.error("Please select a shipping address");
      return;
    }

    if (!isPhysicalGoods && !selectedAddress) {
      toast.error("Please provide billing information");
      return;
    }

    try {
      setIsConfirming(true);
      if (selectedAddress?.id && typeof window !== "undefined") {
        sessionStorage.setItem(CHECKOUT_ADDRESS_KEY, selectedAddress.id);
      }
      router.push(`/checkout/review?source=cart`);
    } catch (error) {
      toast.error("Failed to proceed. Please try again.");
    } finally {
      setIsConfirming(false);
    }
  };

  const handleBack = () => {
    router.push('/cart');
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
      step="details"
      items={items}
      title={isPhysicalGoods ? "Shipping address" : "Billing details"}
      footer={
        <>
          <button type="button" onClick={handleBack} className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 dark:border-white/15 dark:bg-transparent dark:text-slate-200">
            Back
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isConfirming || !selectedAddress || showAddressForm}
            className="checkout-next h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isConfirming ? "Saving" : "Next"}
          </button>
        </>
      }
    >
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
        {isPhysicalGoods
          ? "Choose where this order should be delivered. You can edit a saved address or add a new one."
          : "Choose the billing details for this order."}
      </p>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-900 dark:text-white">
            {isPhysicalGoods ? "Saved addresses" : "Saved billing details"}
          </h2>
          {!showAddressForm && (
            <button
              onClick={() => {
                setEditingAddress(null);
                setShowAddressForm(true);
              }}
              className="flex items-center gap-1.5 text-sm font-semibold text-smart-teal hover:text-smart-teal/80 transition-colors bg-smart-teal/5 px-3 py-1.5 rounded-full"
            >
              <Plus className="h-4 w-4" /> Add New
            </button>
          )}
        </div>

        {showAddressForm ? (
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-smart-teal/20 shadow-xl shadow-smart-teal/5 animate-in fade-in zoom-in-95 duration-300 relative z-10">
            <div className="flex items-center gap-2 mb-8 cursor-pointer text-gray-500 hover:text-smart-teal transition-colors group" onClick={() => { setShowAddressForm(false); setEditingAddress(null); }}>
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-semibold uppercase tracking-wider">
                {editingAddress ? "Cancel edit" : "Back to saved addresses"}
              </span>
            </div>
            <AddressForm
              address={editingAddress}
              onSuccess={() => fetchAddresses(editingAddress?.id || "newest")}
              onCancel={() => { setShowAddressForm(false); setEditingAddress(null); }}
            />
          </div>
        ) : (
          <div className="grid gap-4 relative z-10">
            {shippingAddresses.length === 0 && !isDataLoading && (
              <div className="text-center py-12 bg-gray-50 dark:bg-white/5 rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10">
                <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                  No addresses found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                  Please add a {isPhysicalGoods ? 'shipping' : 'billing'} address to complete your order.
                </p>
                <button
                  onClick={() => {
                    setEditingAddress(null);
                    setShowAddressForm(true);
                  }}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90"
                >
                  Add {isPhysicalGoods ? 'Shipping' : 'Billing'} Address
                </button>
              </div>
            )}

            {shippingAddresses.map((address) => (
              <div
                key={address.id}
                className={`relative p-6 rounded-2xl border-2 transition-all cursor-pointer group ${
                  selectedAddress?.id === address.id
                    ? 'border-smart-teal bg-smart-teal/[0.03] shadow-lg shadow-smart-teal/5'
                    : 'border-gray-100 dark:border-white/5 bg-white dark:bg-zinc-900 hover:border-smart-teal/30'
                }`}
                onClick={() => handleAddressSelect(address)}
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
                        {address.fullName}
                      </p>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setEditingAddress(address);
                          setShowAddressForm(true);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-smart-teal hover:text-smart-teal/80"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      {address.isDefault && (
                        <span className="text-[10px] bg-smart-teal/10 text-smart-teal px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      <p>{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>
                        {address.city}, {address.state} {address.postalCode}
                      </p>
                      <p className="font-semibold text-gray-500 mt-1 uppercase tracking-wider text-[11px]">
                        {address.country}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-4 text-xs font-bold text-gray-900 dark:text-gray-200">
                      <span className="p-1 rounded bg-gray-100 dark:bg-white/10 uppercase tracking-tighter">
                        Mobile
                      </span>
                      {address.mobileNumber}
                    </div>
                  </div>
                  <div
                    className={`h-8 w-8 rounded-full border-2 transition-all flex items-center justify-center ${
                      selectedAddress?.id === address.id
                        ? 'bg-smart-teal border-smart-teal'
                        : 'border-gray-200 dark:border-white/10'
                    }`}
                  >
                    {selectedAddress?.id === address.id && (
                      <svg
                        className="h-5 w-5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CheckoutFrame>
  );
}
