'use server'

import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { Product } from '@/payload-types'
import { CheckoutDetailsType, ProductType } from '@/components/Cart/CartProviderComponent'

import { createHash } from 'node:crypto'
import { generateCartToken } from '@/app/(session)/(frontend)/checkout/cart-token'


function stableStringify(obj: any): string {
    if (obj === null || typeof obj !== 'object') {
        return JSON.stringify(obj)
    }

    if (Array.isArray(obj)) {
        return `[${obj.map(stableStringify).join(',')}]`
    }

    return `{${Object.keys(obj).sort().map(key =>
        `${JSON.stringify(key)}:${stableStringify(obj[key])}`
    ).join(',')}}`
}

function getChecksum(obj: object): string {
    return createHash('sha256')
        .update(stableStringify(obj))
        .digest('hex')
}



export type TrustedProductType = {
    product: Product,
    product_id: string,
    quantity: number,
    size?: string | null,
    id: string,
    priceInCents: number
}


export default async function handlePackageAndLockCart(props: {
    cart: ProductType[] | null,
    checkoutDetails: Partial<CheckoutDetailsType>,
}): Promise<{
    success: false, 
    message: string, 
} | {
    success: true,
    items: TrustedProductType[],
    message?: string,
    order_id: string,
    token: string,
    totalPreTaxValueInCents: number
}> {

    try {

        if (!props.cart) {
            return {
                success: false,
                message: "No cart provided"
            }
        }

        const payload = await getPayload({ config: configPromise });

        // Get the cart items from the database directly
        const trustedItemsInCart = await payload.find({
            collection: 'products',
            draft: false,
            where: {
                id: {
                    in: props.cart.map(item => item.product.id)
                }
            }
        });

        // If cart does not match
        if (trustedItemsInCart.docs.length != props.cart?.length) {
            return {
                success: false,
                message: "Something went wrong. At least one of the items in the cart is unavaliable."
            }
        }


        let totalPreTaxValueInCents = 0;
        for (const item of trustedItemsInCart.docs) {

            // Cannot have inactive items in the cart
            if (!item.active) {
                return {
                    success: false,
                    message: `${item.name} is not active.`
                }
            }

            const cartProduct = props.cart?.find(x => x.id == item.id)
            const chosen_size = item.sizes?.find(x => x.id == cartProduct?.size);

            // Canoot buy stock that does not exist
            if (!chosen_size?.count || chosen_size.count == 0 || chosen_size.count < (cartProduct?.quantity ?? 1)) {
                return {
                    success: false,
                    message: `${item.name} has insuffienct items in stock for the chosen size.`
                }
            }

            const price = item.prices && item.prices[0];
            if (!price) {
                return {
                    success: false,
                    message: `Could not find a price for product ${item.id}`
                }
            }

            totalPreTaxValueInCents = totalPreTaxValueInCents + (price.amount * 100)
        }

        const items = props.cart.map(item => {

            const trustedItem = trustedItemsInCart.docs.find(x => x.id == item.product.id);

            if (!trustedItem) {
                throw new Error("Could not find a trusted item.")
            }

            const price = trustedItem.prices && trustedItem.prices[0];

            return {
                product: trustedItem,
                product_id: trustedItem.id,
                quantity: item.quantity,
                size: item.size,
                id: item.id,
                priceInCents: ((price?.amount ?? 0) * item.quantity) * 100
            }
        });

        const immuttableContents = {
            cart: items.map(item => ({
                product: item.product.id,
                size: item.size,
                quantity: item.quantity,
                priceInCents :item.priceInCents,
            })),
            totalPreTaxValueInCents,
        }

        const checksum = getChecksum(immuttableContents);

        const result = await payload.create({
            collection: 'orders',
            draft: false,
            data: {
                name: props.checkoutDetails.emailAddress,
                emailAddress: props.checkoutDetails.emailAddress,
                delivery_type: props.checkoutDetails.pickup,
                delivery_to: {},
                status: 'incomplete',
                history: [
                    {
                        type: 'default',
                        description: "Incomplete order created. Email provided, user moved to the checkout page. Order generated and locked with cart items.",
                        createdAt: new Date().toString()
                    }
                ],
                ...immuttableContents,
                checksum
            }
        });

        if (!result.id) {
            return {
                success: false,
                message: 'Failed to create order'
            }
        }

        const token = await generateCartToken({
            cartId: result.id,
            cartHash: checksum
        })

        return {
            success: true,
            items,
            order_id: result.id,
            token,
            totalPreTaxValueInCents
        }


    }
    catch (err) {

        console.log(err);

        return {
            success: false,
            message: 'Something went wrong'
        }
    }
}