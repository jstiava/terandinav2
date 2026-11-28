import { authenticated } from "@/access/authenticated";
import { CollectionConfig } from "payload";



export const CRM: CollectionConfig = {
    slug: "crm",
    labels: {
        singular: "Customers",
        plural: "Customers"
    },
    access: {
        create: authenticated,
        delete: authenticated,
        read: authenticated,
        update: authenticated,
    },
    admin: {
        useAsTitle: 'fullName',

    },
    fields: [
        {
            name: 'firstName',
            type: 'text',
        },
        {
            name: 'lastName',
            type: 'text',
        },
        {
            name: 'fullName',
            type: 'text',
        },
        {
            name: 'emailAddress',
            type: 'text',
            unique: true
        },
        {
            name: 'phoneNumber',
            type: 'text',
        },
        {
            name: 'isTest',
            type: 'checkbox',
            defaultValue: false,
        },
        {
            name: "isSubscribedToNewsletter",
            label: "Is subscribed to newsletter?",
            type: "select",
            defaultValue: "not_subscribed",
            options: [ 
                { label: "Subscribed", value: 'subscribed' },
                { label: "Not subscribed", value: 'not_subscribed' }
            ]
        }

    ]
}