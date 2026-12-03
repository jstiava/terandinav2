'use client'

import { CartProvider } from '@/components/Cart/CartProviderComponent';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldContent, FieldLabel } from '@/components/ui/field';
import { cn } from '@/utilities/cn';
import { AddressElement, Elements } from '@stripe/react-stripe-js';
import { loadStripe, StripeAddressElementChangeEvent, StripeElementsOptions } from '@stripe/stripe-js';
import { ReactNode, useContext, useEffect, useState } from 'react';

const STRIPE_PUBLISHABLE_KEY = "pk_test_51RbubdPf2y8hwgTueP49rSJA5wOI4dDCmG3sytOH7Tc8TcmLvnOkRcu3Kr3VxsOYw7VNvAHl8thXiiJgJR9ZPhdU00o6yQdbXK"
const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

export default function StripeElements(props: {
    paymentIntent: any,
    children: ReactNode
}) {

    const options = { 
        clientSecret: props.paymentIntent.clientSecret,
        appearance: {
            theme: "stripe",
            variables: {
                colorPrimary: '#331300',
                // colorBackground: '#f4f4f4',
                colorText: '#30313d',
                colorDanger: '#df1b41',
                fontFamily: 'Archivo, Ideal Sans, system-ui, sans-serif',
                spacingUnit: '0.25rem',
                borderRadius: '0.25rem',
            }
        },
        fonts: [
            {
                family: 'Archivo',
                src: 'url("https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,100..900;1,100..900&family=Inconsolata:wght@200..900&family=Overpass:ital,wght@0,100..900;1,100..900&display=swap")',
                weight: '500',
            }
        ]
    } as StripeElementsOptions;

    if (!props.paymentIntent || !options || !props.paymentIntent.clientSecret || !stripePromise) {
        return (
            <div className="flex flex-col h-20 w-full items-center justify-center gap-3 rounded-sm border border-destructive/20 bg-destructive/5 text-destructive">
                <span className="text-xs font-medium">
                    Something went wrong. Please try again.
                </span>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 w-full">
                <Elements {...{
                    stripe: stripePromise,
                    options
                }}>
                   {props.children}
                </Elements>
        </div>
    )
}
