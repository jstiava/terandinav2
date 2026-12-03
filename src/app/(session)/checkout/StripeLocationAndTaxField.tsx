'use client'
import { cn } from '@/utilities/cn';
import { AddressElement, Elements } from '@stripe/react-stripe-js';
import { loadStripe, StripeAddressElementChangeEvent, StripeElementsOptions } from '@stripe/stripe-js';

export default function StripeLocationAndTaxField({ onChange }: {
    onChange: ((event: StripeAddressElementChangeEvent) => any) | undefined
}) {

    return (
        <div className="flex flex-col gap-4 w-full">
            <div className={cn(
                "flex flex-col w-full rounded-md border border-border p-4 gap-4 rounded-xl",
            )}>
                <AddressElement
                    id="address-element"
                    options={{
                        allowedCountries: ['US'],
                        mode: 'shipping',
                        display: {
                            name: 'split'
                        },
                        fields: {
                            phone: 'always',

                        },
                    }}
                    onChange={onChange}
                />

            </div>
        </div>
    )
}
