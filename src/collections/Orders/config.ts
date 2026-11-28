import type { CollectionConfig } from 'payload'
import { authenticated, isAdmin } from '../../access/authenticated'


export const Orders: CollectionConfig = {
    slug: 'orders',
    access: {
        create: () => false,
        delete: isAdmin,
        read: authenticated,
        update: isAdmin,
    },
    admin: {
        defaultColumns: [
            'id',
            'name',
            'status',
            'cart',
            'orderTrackingToken',
            'updatedAt',
        ],
        useAsTitle: 'id',
    },

    fields: [
        {
            type: 'tabs',

            tabs: [
                {
                    label: 'General',

                    fields: [
                        {
                            name: 'name',
                            type: 'text',
                        },
                        {
                            name: 'firstName',
                            type: 'text',
                        },
                        {
                            name: 'lastName',
                            type: 'text',
                        },
                        {
                            name: 'emailAddress',
                            type: 'text',
                        },
                        {
                            name: 'phone',
                            type: 'text',
                        },
                         {
                            name: 'isTest',
                            type: 'checkbox',
                            defaultValue: true
                        },
                        {
                            name: "customer",
                            type: "relationship",
                            relationTo: "crm",
                            hasMany: false
                        },
                        {
                            name: 'delivery_type',
                            type: 'select',
                            options: [
                                { label: "Pickup", value: "pickup" },
                                { label: "Delivery", value: 'delivery' }
                            ],
                        },
                        {
                            name: 'delivery_to',
                            type: 'json',
                        },
                        {
                            name: 'billingAddress',
                            type: 'json',
                        },
                        {
                            name: 'status',
                            type: 'select',
                            options: [
                                { label: "Incomplete", value: "incomplete" },
                                { label: "Paid", value: 'paid' },
                                { label: "En-route", value: 'en-route' },
                                { label: "Received", value: "received" },
                                { label: "Triggered return", value: 'triggered_return' },
                                { label: "Refunded", value: "refunded" }
                            ],
                            required: true
                        },
                        {
                            name: 'checksum',
                            type: 'text',
                            hidden: true,
                        },
                        {
                            name: 'orderTrackingToken',
                            type: 'text',
                            access: {
                                update: () => false,
                                create: () => false
                            }
                        },
                    ],
                },
                {
                    label: 'Order Contents',
                    fields: [
                        {
                            name: "totalPreTaxValueInCents",
                            type: "number",
                        },
                        {
                            name: "taxesAddedInCents",
                            type: "number",
                        },
                        {
                            name: "totalSaleInCents",
                            type: "number",
                        },
                        {
                            name: "cart",
                            labels: {
                                plural: "items",
                                singular: "item"
                            },
                            admin: {
                                initCollapsed: true,
                            },
                            type: "array",
                            fields: [
                                {
                                    name: 'product',
                                    type: 'relationship',
                                    relationTo: 'products'
                                },
                                {
                                    name: "size",
                                    type: 'text'
                                },
                                {
                                    name: "quantity",
                                    type: 'number'
                                },
                                {
                                    name: "priceInCents",
                                    type: "number"
                                }
                            ]
                        },


                    ],
                },
                {
                    label: "History",
                    fields: [
                        {
                            name: 'history',
                            type: "array",
                            admin: {
                                initCollapsed: true,
                            },
                            fields: [
                                {
                                    name: "type",
                                    type: "select",
                                    options: [
                                        { label: "Action required", value: "action_required" },
                                        { label: "Progress made", value: "progress_made" },
                                        { label: "Edit", value: "edit" },
                                        { label: "Default", value: "default" },
                                        { label: "Square", value: "square" },
                                        { label: "Shippo", value: "shippo" }
                                    ]
                                },
                                {
                                    name: "description",
                                    type: "text",
                                    required: true
                                },
                                {
                                    name: "createdAt",
                                    type: 'date',
                                    required: true,
                                    admin: {
                                        date: {
                                            pickerAppearance: 'dayAndTime',
                                            displayFormat: 'MMM d, yyyy h:mm a',
                                        },
                                    },
                                },

                            ]
                        }
                    ]
                }
            ],
        },
    ],
}


