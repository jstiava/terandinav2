'use server'

import { TrustedProductType } from "@/app/(session)/(frontend)/checkout/handlePackageAndLockCart";
import Mongo from "@/utilities/mongo";

export const decrementInventoryAccordingToCartQuantity = async (props: {
    cart: TrustedProductType[]
}) => {

    const mongo = await Mongo.getInstance();

    if (!props.cart) {
        throw new Error("Cart is empty.");
    }

    const commands: any[] = [];
    for (const item of props.cart) {
        commands.push({
            updateOne: {
                filter: { _id: item.product_id },
                update: { $inc: { 'sizes.$[size].count': -1 } },
                arrayFilters: [{ 'size.id': item.size, 'size.count': { $gt: 0 } }],
            },
        },)
    }
    await mongo.clientPromise.bulkWrite(commands)

    return true;

}
