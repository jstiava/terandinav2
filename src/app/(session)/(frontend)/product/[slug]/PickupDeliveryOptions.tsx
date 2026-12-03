'use client'

import { CartProvider } from "@/components/Cart/CartProviderComponent"
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/utilities/cn";
import { MapPinIcon, PackageIcon } from "lucide-react";
import { useContext } from "react"



export default function PickupDeliveryOptions() {

    const { ...CartContext } = useContext(CartProvider);

    return (
        <div className="flex flex-col w-full gap-4 ">

            <div className="flex w-full">
                <Field>
                {/* <FieldLabel>Font Weight</FieldLabel> */}
                <ToggleGroup {...{
                    type: 'single',
                    className: 'gap-2 flex rounded-xl border px-2 py-2 h-16',
                    value: CartContext.checkoutDetails?.pickup
                }} >
                    <ToggleGroupItem
                        value="delivery"
                        aria-label="Light"
                        className="flex flex-1 min-w-0 size-16 items-center justify-center !rounded-lg px-4 gap-2 w-fit h-full"
                    >
                        <PackageIcon />
                        <span className="text-sm ">Ship</span>
                    </ToggleGroupItem>
                    <ToggleGroupItem
                        value="pickup"
                        aria-label="Light"
                        className="flex flex-1 min-w-0 size-16 items-center justify-center !rounded-lg px-4 gap-2 w-fit h-full"
                        disabled
                    >
                        <MapPinIcon />
                        <span className="text-sm ">Pickup</span>
                    </ToggleGroupItem>
                </ToggleGroup>
            </Field>
            </div>

        </div>
    )
}