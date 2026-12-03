'use client'

import { useContext, useEffect, useMemo, useState } from "react"
import { CartProvider } from "./CartProviderComponent"
import { Button } from "../ui/button";
import { ShoppingBasketIcon, XIcon } from "lucide-react";
import * as Drawer from "@/components/ui/drawer";
import { useRouter } from "next/navigation";
import ProductCardInCart from "@/components/Cart/ProductCardInCart";
import ContinueToCheckoutButton from "@/components/Cart/ContinueToCheckoutButton";
import { formatPrice } from "@/collections/Products/formatPrice";
import Image from "next/image";
import { cn } from "@/utilities/cn";




export default function CartDrawer() {

    const router = useRouter();
    const { ...CartContext } = useContext(CartProvider);

    const [cartChanged, setCartChanged] = useState(false);

    const [isFullScreen, setIsFullScreen] = useState(false);

    useEffect(() => {

        if (!CartContext.cart || CartContext.cart.length === 0) {
            setCartChanged(false)
            return;
        }

        setCartChanged(true)

        setTimeout(() => {
            setCartChanged(false)
        }, 500);

    }, [CartContext.cart]);



    return (
        <Drawer.Drawer {...{
            direction: 'right',
            open: CartContext.isOpen,
            onOpenChange: (open) => {
                open ? CartContext.open() : CartContext.close()
            }
        }}>
            <Drawer.DrawerTrigger asChild>
                <Button {...{
                    variant: "ghost",
                    className: `aspect-square w-11 h-fit`

                }}>
                    <ShoppingBasketIcon {...{
                        className: `${cartChanged ? 'animate-bounce' : ''}`
                    }} />
                </Button>
            </Drawer.DrawerTrigger>
            <Drawer.DrawerContent {...{
                className: cn(
                    "fixed flex flex-col  inset-y-0 right-0 left-auto z-[101] h-full  flex flex-col border-l bg-background outline-none",
                    "w-full transition-[max-width] duration-500 ease-in-out",
                    isFullScreen ? 'max-w-none' : 'max-w-[70rem]'
                )
            }}>

                <div className="flex flex-col w-full h-full justify-between ">

                    <div className="flex flex-1 min-h-0 w-full">
                        <div className="flex flex-col h-full w-full">
                            <div className="flex w-full justify-between items-center h-14 px-5">
                                <a {...{
                                    href: "/"
                                }}>
                                    <Image {...{
                                        src: "/logos/Terandina_clear.png",
                                        width: 40,
                                        height: 25,
                                        alt: "Terandina LLC"
                                    }} />

                                </a>

                                <Drawer.DrawerTitle className="text-xs opacity-50 p-0">Shopping Cart</Drawer.DrawerTitle>

                                <Button {...{
                                    variant: "ghost",
                                    className: `aspect-square w-11 h-fit`,
                                    onClick: e => CartContext.close()
                                }}>
                                    <XIcon />
                                </Button>

                            </div>

                            <div className="flex flex-col gap-4 py-6 px-4 md:px-8 md:py-10">


                                {!CartContext.cart || CartContext.cart.length === 0 && (
                                    <div className="flex w-full h-fit py-4 items-center justify-center opacity-50 text-xs">
                                        <span>Cart is empty.</span>
                                    </div>
                                )}

                                {CartContext.cart?.map(item => {

                                    const chosenSize = item.size ? item.product.sizes?.find(x => x.id == item.size) : null;
                                    const totalQuantity = chosenSize?.count ?? 0;

                                    const key = `${item.id}_${chosenSize?.id ?? 'no_chosen_size'}`

                                    if (!chosenSize) {
                                        return <span key={item.id}>Something went wrong with {item.id}</span>
                                    }

                                    return (
                                        <ProductCardInCart
                                            key={key} {...{
                                                id: key,
                                                product: item.product,
                                                quantity: item.quantity,
                                                size: chosenSize,
                                                totalQuantity,
                                                unitPriceInCents: item.unitPriceInCents
                                            }}
                                        />
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-full h-fit py-6 px-4 md:px-8 md:py-10">
                        <div className="flex items-baseline justify-between px-4">
                            <span className="text-base font-medium">Total</span>

                            <span className="font-canela text-2xl tabular-nums">{formatPrice(CartContext.subtotal, "usd")}</span>
                        </div>

                        <div className="flex flex-col items-center justify-center flex-col w-full p-4 gap-2">

                            <ContinueToCheckoutButton />

                            <Button {...{
                                className: "w-full",
                                size: 'lg',
                                variant: "outline",
                                onClick: e => {
                                    CartContext.close()
                                }
                            }}>
                                Keep Shopping
                            </Button>
                            <p className="text-center text-xs opacity-50">Free standard shipping on all U.S. orders. Taxes and fees will be calculated at checkout.</p>
                        </div>
                    </div>
                </div>

            </Drawer.DrawerContent>
        </Drawer.Drawer>
    )
}