'use server'

import { getPayload } from "payload";
import configPromise from '@payload-config'
import { headers } from "next/headers";


function normalizeSearchQuery(
    input: string,
    options: {
        lowercase?: boolean;
        stripDiacritics?: boolean;
        allowPunctuation?: boolean;
    } = {}
): string {
    const {
        lowercase = true,
        stripDiacritics = true,
        allowPunctuation = false,
    } = options;

    let value = input.trim();
    if (!value) return "";

    // Normalize Unicode composition (NFC) first
    value = value.normalize("NFC");

    // Optional: remove accents/diacritics (e.g. "café" -> "cafe", "O'Hare" stays clean)
    if (stripDiacritics) {
        value = value.normalize("NFD").replace(/\p{Diacritic}/gu, "");
    }

    if (!allowPunctuation) {
        // Keep letters, numbers, spaces, hyphens, and @ (useful for emails/handles/codes)
        value = value.replace(/[^\p{L}\p{N}\s@-]+/gu, " ");
    }

    // Collapse repeated whitespace (spaces, tabs, newlines) into a single space
    value = value.replace(/\s+/g, " ").trim();

    return lowercase ? value.toLocaleLowerCase() : value;
}


export default async function handleRecordSearchQuery(props: {
    query: string
}) {

    if (!props.query) {
        return {
            succcess: false,
            message: "Query required.",
        }
    }

    const payload = await getPayload({ config: configPromise });

    const { user } = await payload.auth({
        headers: await headers(),
    })

    const cleanedQuery = normalizeSearchQuery(props.query);

    // if (user) {
    //     return {
    //         success: true,
    //         message: "Do not record sign in user searches",
    //         query: props.query
    //     }
    // }

    const docs = await payload.find({
        collection: 'search',
        where: {
            text: {
                equals: cleanedQuery
            }
        },
        limit: 1
    });

    if (docs.docs && docs.docs.length == 1) {

        const doc = docs.docs[0]!;

        const updated = await payload.update({
            collection: 'search',
            data: {
                quantity: Number(doc.quantity ?? 1) + 1
            },
            where: {
                text: {
                    equals: cleanedQuery
                }
            },
        })

        return {
            success: true,
            message: "Existing query updated",
            query: props.query
        }
    }



    const result = await payload.create({
        collection: "search",
        data: {
            quantity: 1,
            text: cleanedQuery
        }
    })

    return {
        success: true,
        message: "New query recorded",
        query: props.query
    }

}