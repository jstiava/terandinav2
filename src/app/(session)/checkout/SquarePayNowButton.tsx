'use client'

import { CartProvider } from '@/components/Cart/CartProviderComponent'
import { Button } from '@/components/ui/button'
import { RefObject, useContext, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SquarePayNowButton({ cardRef }: { cardRef: RefObject<any> }) {

  const router = useRouter();
  const { ...CartContext } = useContext(CartProvider);
  const [state, setState] = useState<'stable' | 'loading' | 'done'>('stable');

  const handleConfirm = async (e: any) => {

    setState('loading');

    if (!CartContext.checkoutDetails || !CartContext.checkoutDetails?.totalDue) {
      return;
    }

    const squareBillingContact = {
      givenName: CartContext.checkoutDetails?.billingAddress?.firstName,
      familyName: CartContext.checkoutDetails?.billingAddress?.lastName,
      phone: CartContext.checkoutDetails.billingAddress?.phone,
      addressLines: [
        CartContext.checkoutDetails?.billingAddress?.address.line1,
        CartContext.checkoutDetails?.billingAddress?.address.line2,
      ].filter(Boolean),
      city: CartContext.checkoutDetails?.billingAddress?.address.city,
      state: CartContext.checkoutDetails?.billingAddress?.address.state,
      postalCode: CartContext.checkoutDetails?.billingAddress?.address.postal_code,
      countryCode: CartContext.checkoutDetails?.billingAddress?.address.country,
      email: CartContext.checkoutDetails?.billingAddress?.emailAddress,
    }

    const paymentReadyPayload = {
      amount: (CartContext.checkoutDetails?.totalDue / 100).toFixed(2),
      currencyCode: 'USD',
      billingContact: squareBillingContact,
      intent: 'CHARGE',
      customerInitiated: true,
      sellerKeyedIn: false,
    }

    const token = await cardRef.current.tokenize(paymentReadyPayload);

    const result = await CartContext.handlePayNow({
      token
    });

    if (!result.success) {
      setState('stable')
      alert(result.message)
    }

    console.log(result);

  }

  return (
    <Button
      {...{
        size: 'lg',
        className: 'w-full mt-4 h-12 rounded-xl shadow-lg bg-black',
        onClick: handleConfirm,
        disabled: !cardRef || !cardRef.current,
      }}
    >
      {state == 'loading' ? (<div
        {...{
          className:
            'h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white',
        }}
      />) : (<>Pay Now</>)}
    </Button>
  )
}
