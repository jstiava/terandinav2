'use server'
import { getPayload } from 'payload'
import { Address, SquareClient, SquareEnvironment } from 'square'
import configPromise from '@payload-config'
import { handleApplicationEventWithEmails } from '@/collections/Emails/handleApplicationEventWithEmails'
import { verifyCartToken } from '@/app/(session)/(frontend)/checkout/cart-token'
import { createHash, randomBytes } from 'crypto'
import { Product } from '@/payload-types'
import { StripeLocationDetails } from '@/components/Cart/CartProviderComponent'


const square = new SquareClient({
    token: process.env.SQUARE_SANDBOX_ACCESS_TOKEN,
    environment: SquareEnvironment.Sandbox,
});


export default async function handleCompleteSquarePayment(props: {
    token: string,
    sourceId: string,
}) {

    try {

        const payload = await getPayload({ config: configPromise });

        const decryptedTokenData = await verifyCartToken(props.token);

        if (!decryptedTokenData || !decryptedTokenData.cartId) {
            return {
                success: false,
                message: "Token invalid or expired."
            }
        }

        const order = await payload.findByID({
            collection: "orders",
            id: decryptedTokenData?.cartId
        });

        const { billingAddress, delivery_to, ...rest } = order;

        const billing = (billingAddress as StripeLocationDetails);
        const delivery = (delivery_to as StripeLocationDetails);

        if (!delivery.address?.line1 && order.delivery_type == 'delivery') {
            return {
                success: false,
                message: "No delivery address"
            }
        }

        if (!order.emailAddress) {
            return {
                success: false,
                message: "Email address required"
            }
        }



        // Prepare square billing contact information
        const billingAddressForSquare: Address = {
            addressLine1: billing.address.line1,
            addressLine2: billing.address.line2,
            locality: billing.address.city,
            administrativeDistrictLevel1: billing.address.state,
            postalCode: billing.address.postal_code,
        }

        // Prepare square billing contact information
        const shippingAddressForSquare: Address = {
            addressLine1: delivery.address.line1,
            addressLine2: delivery.address.line2,
            locality: delivery.address.city,
            administrativeDistrictLevel1: delivery.address.state,
            postalCode: delivery.address.postal_code,
        }

        const amountInCents = BigInt(order.totalSaleInCents ?? 0);

        const payment = await square.payments.create({
            sourceId: props.sourceId,
            idempotencyKey: order.id,
            amountMoney: {
                amount: amountInCents,
                currency: 'USD',
            },
            billingAddress: billingAddressForSquare,
            buyerEmailAddress: order.emailAddress,
            shippingAddress: shippingAddressForSquare,
            locationId: process.env.SQUARE_SANDBOX_LOCATION_ID,
        });

        if (!payment.payment) {
            console.log(payment);
            return {
                success: false,
                message: "Payment failed"
            }
        }

        const orderTrackingToken = generateOrderTrackingToken();


        const { address: delivery_address, ...restOfDeliveryTo } = delivery;
        const { address: billing_address, ...restOfBilling } = billing;

        const emails = await handleApplicationEventWithEmails({
            event: 'user:with_successful_purchase_complete',
            variables: {
                ...Object.fromEntries(
                    Object.entries(rest).map(([key, value]) => [`order:${key}`, value]),
                ),
                ...Object.fromEntries(
                    Object.entries(restOfBilling ?? {}).map(([key, value]) => [`order:billingAddress:${key}`, value]),
                ),
                ...Object.fromEntries(
                    Object.entries(restOfDeliveryTo ?? {}).map(([key, value]) => [`order:deliveryTo:${key}`, value]),
                ),
                ...Object.fromEntries(
                    Object.entries(delivery_address ?? {}).map(([key, value]) => [`order:deliveryTo:address:${key}`, value]),
                ),
                ...Object.fromEntries(
                    Object.entries(billing_address ?? {}).map(([key, value]) => [`order:billingAddress:address:${key}`, value]),
                ),
                // @ts-ignore
                "order:cart": order.cart,
                'order:emailAddress': order.emailAddress,
                'order:billingAddress:address': `${billing_address.line1},${billing_address.line2 ? ` ${billing_address.line2},`  :  ""} ${billing_address.city}, ${billing_address.state}, ${billing_address.country} ${billing_address.postal_code}`,
                'order:deliveryTo:address': `${delivery_address.line1},${delivery_address.line2 ? ` ${delivery_address.line2},`  :  ""} ${delivery_address.city}, ${delivery_address.state}, ${delivery_address.country} ${delivery_address.postal_code}`
            }
        });

        await payload.update({
            collection: "orders",
            id: order.id,
            data: {
                status: "paid",
                orderTrackingToken: orderTrackingToken.tokenHash,
                history: [
                    ...(order.history ?? []),
                    {
                        type: 'square',
                        description: "Payment created in Square successfully",
                        createdAt: new Date().toString()
                    },
                    {
                        type: 'default',
                        description: "Emails sent out associated with a completed payment",
                        createdAt: new Date().toString()
                    }
                ]
            }
        })

        return {
            success: true,
            orderTrackingToken: orderTrackingToken.token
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


function generateOrderTrackingToken() {
    const token = randomBytes(32).toString('hex')

    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex')

    return { token, tokenHash }
}




