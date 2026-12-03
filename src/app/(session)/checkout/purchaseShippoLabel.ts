'use server'

import { Shippo } from "shippo";


const shippo = new Shippo({
    apiKeyHeader: process.env.SHIPPO_TEST_TOKEN,
    // the API version can be globally set, though this is normally not required
    // shippoApiVersion: "<YYYY-MM-DD>",
});

export async function purchaseShippoLabel({ rateId, orderId }: {
    rateId: string,
    orderId: string
}) {

    const transaction = await shippo.transactions.create({
        rate: rateId,
        labelFileType: 'PDF_4x6',
        async: false,
        metadata: `Order ${orderId}`,
    })

    if (transaction.status !== 'SUCCESS') {
        throw new Error(
            `Label purchase failed: ${transaction.messages?.map((message) => message.text).join(', ') || transaction.status}`,
        )
    }

    return {
        label: {
            transactionId: transaction.objectId,
            labelUrl: transaction.labelUrl,
            trackingNumber: transaction.trackingNumber,
            trackingUrl: transaction.trackingUrlProvider,
        }
    }
}