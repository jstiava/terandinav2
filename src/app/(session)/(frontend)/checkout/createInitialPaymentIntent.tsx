'use server'

import { TrustedProductType } from "@/app/(session)/(frontend)/checkout/handlePackageAndLockCart";
import Stripe from "stripe"

interface StripePriceQuantityStub {
    price: any,
    quantity: number
}

const stripe = new Stripe(String(process.env.STRIPE_SECRET_KEY))

export async function createInitialPaymentIntent(props: {
  totalPreTaxValueInCents: number,
  idempotencyKey: string
}) {

   try {
     const metadata: Record<string, string> = {}
    //  props.items.forEach((item: any, index: number) => {
    //    metadata[`item_${index}`] = JSON.stringify(reduceStripeCheckoutItem(item))
    //  })

     const paymentIntent = await stripe.paymentIntents.create({
       amount: props.totalPreTaxValueInCents,
       currency: 'usd',
       payment_method_types: ['card', 'us_bank_account'],
       metadata,
     }, {
      idempotencyKey: props.idempotencyKey
     })

     return {
       paymentIntentId: paymentIntent.id,
       clientSecret: paymentIntent.client_secret,
       subtotal: props.totalPreTaxValueInCents,
       totalDue: props.totalPreTaxValueInCents,
     }
   }
   catch (err) {
     throw Error("Could not complete stripe payment intent creation.")
   }

}
