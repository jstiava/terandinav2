'use server'
import configPromise from '@payload-config'
import { handleApplicationEventWithEmails } from "@/collections/Emails/handleApplicationEventWithEmails";
import { getPayload } from "payload"; 

export default async function handleSubscribeToNewsletter(props: {
    email_address: string,
    comments?: string | null,

}) {

    try {

        const payload = await getPayload({ config: configPromise });

        const findDuplicateEmail = await payload.find({
            collection: 'crm',
            where: {
                emailAddress: {
                    equals: props.email_address
                }
            }
        });

        if (findDuplicateEmail.docs && findDuplicateEmail.docs.length > 0) {
            console.log({
                message: "Someone has attempted to re-subscribed to the newsletter",
                props
            })
            return {
                success: true
            }
        }

        const result = await payload.create({
            collection: "crm",
            draft: false,
            data: {
                emailAddress: props.email_address,
                isTest: false
            }
        })

        const emails = await handleApplicationEventWithEmails({
            event: 'user:with_subscribe_to_newsletter',
            variables: {
                "customer:email_address": props.email_address,
                'customer:comment': props.comments ?? "",
                "customer:name": ""
            }
        });

        return {
            success: true,
            emails,
            result
        }
    }
    catch (err) {

        console.log(err);

        return {
            success: false
        }
    }

}