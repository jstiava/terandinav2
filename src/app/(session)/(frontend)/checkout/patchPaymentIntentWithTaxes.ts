'use server'

import Stripe from 'stripe'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { ProductType, StripeLocationDetails } from '@/components/Cart/CartProviderComponent'
import { Product } from '@/payload-types'
import { TrustedProductType } from '@/app/(session)/(frontend)/checkout/handlePackageAndLockCart'
import { verifyCartToken } from '@/app/(session)/(frontend)/checkout/cart-token'

const stripe = new Stripe(String(process.env.STRIPE_SECRET_KEY))

export async function patchPaymentIntentWithTaxes(props: {
  cartToken: string,
  deliveryTo: StripeLocationDetails,
  billingAddress: StripeLocationDetails
  paymentIntentId: string
}) {


  try {

    const payload = await getPayload({ config: configPromise });

    const oldIntent = await stripe.paymentIntents.retrieve(props.paymentIntentId);

    if (!oldIntent) {
      throw Error('No old intent')
    }

    const decryptedTokenData = await verifyCartToken(props.cartToken);

    if (!decryptedTokenData || !decryptedTokenData.cartId) {

      console.log(decryptedTokenData);

      return {
        success: false,
        message: "Token invalid or expired."
      }
    }

    const order = await payload.findByID({
      collection: "orders",
      id: decryptedTokenData?.cartId
    });

    if (!order.cart) {
      throw Error('No old intent')
    }

    const lineItems: Stripe.Tax.CalculationCreateParams.LineItem[] = order.cart?.map((item) => ({
      amount: item.priceInCents ?? 0,
      reference: item.id!,
      tax_behavior: 'exclusive' as const,
      metadata: {},
      quantity: item.quantity ?? 1
    }));

    const taxCalculation = await stripe.tax.calculations.create({
      currency: 'usd',
      line_items: lineItems,
      customer_details: {
        address: props.billingAddress.address,
        address_source: 'shipping',
      },
    })


    const taxAmount = taxCalculation.tax_amount_exclusive
    const total = oldIntent.amount + taxAmount

    const updatedIntent = await stripe.paymentIntents.update(props.paymentIntentId, {
      amount: total,
    });

    await payload.update({
      collection: "orders",
      id: order.id,
      data: { 
        name: `${props.billingAddress.firstName} ${props.billingAddress.lastName}`,
        delivery_type: 'delivery',
        emailAddress: props.billingAddress.emailAddress,
        firstName: props.billingAddress.firstName,
        lastName: props.billingAddress.lastName,
        phone: props.billingAddress.phone,
        taxesAddedInCents: taxAmount,
        totalSaleInCents: total,
        totalPreTaxValueInCents: oldIntent.amount,
        delivery_to: props.deliveryTo,
        billingAddress: props.billingAddress,
        history: [
          ...(order.history ?? []),
          {
            type: 'progress_made',
            description: "Delivery details and billing address entered",
            createdAt: new Date().toString()
          }, 
        ]
      }
    })


    console.log({
      message: "patchPaymentIntentWithTaxes",
      taxCalculation,
      lineItems,
      taxAmount,
      total
    })

    return {
      success: true,
      tax: taxAmount,
      subtotal: oldIntent.amount,
      total,
    }

  }
  catch (err) {
    console.log(err);
    return {
      success: false,
      message: "Something went wrong"
    }
  }
}
