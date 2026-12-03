'use client'

import { formatPrice } from "@/collections/Products/formatPrice";
import { CartProvider } from "@/components/Cart/CartProviderComponent"
import { defaultSizeToPlaintext } from "@/components/Cart/ProductCardInCart";
import ImageWithSkeleton from "@/components/ImageWithSkeleton";
import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";
import { useContext } from "react"


export default function CheckoutCartInventory() {

    const CartContext = useContext(CartProvider);

    return (
        <div className="flex flex-col p-0 gap-2 w-full">
            {CartContext.cart?.map(item => {

                const chosenSize = item.size ? item.product.sizes?.find(x => x.id == item.size) : null

                return (
                    <div
                        key={item.id}
                        {...{
                            className: "flex w-full gap-4 p-3"
                        }}>
                        <div className="flex flex-1 gap-4 min-w-0">
                            <ImageWithSkeleton {...{
                                className: "flex size-16 aspect-square bg-border bg-cover bg-center bg-no-repeat",
                                src: item.product.images && item.product.images.length > 0 ? (item.product.images[0].image as any).thumbnailURL : "",
                                alt: item.product.images && item.product.images.length > 0 ? (item.product.images[0].image as any).alt : ""
                            }} />
                            <div className="flex flex-col gap-2 text-xs">
                                <span {...{
                                    className: "uppercase "
                                }}>{item.product.name}</span>
                                <span >{chosenSize ? chosenSize.label == 'custom' ? chosenSize.customLabel : defaultSizeToPlaintext(chosenSize?.label ?? chosenSize.customLabel ?? chosenSize.id ?? "No size label") : "No size label"}</span>
                                <span >Quantity: {item.quantity}</span>
                            </div>
                        </div>
                        <div className="flex flex-col w-fit items-end text-xs gap-0">
                            {item.quantity == 1 ? (
                                <span className="font-bold">{item.product.prices && item.product.prices.length > 0 ? formatPrice(item.product.prices[0].amount * 100 * item.quantity, item.product.prices[0].currency) : "--"}</span>
                            ) : (
                                <>
                                    <span>{item.quantity}  x  {item.product.prices && item.product.prices.length > 0 ? formatPrice(item.product.prices[0].amount * 100, item.product.prices[0].currency) : "--"}</span>
                                    <span className="font-bold">{item.product.prices && item.product.prices.length > 0 ? formatPrice(item.product.prices[0].amount * 100 * item.quantity, item.product.prices[0].currency) : "--"}</span>
                                </>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}