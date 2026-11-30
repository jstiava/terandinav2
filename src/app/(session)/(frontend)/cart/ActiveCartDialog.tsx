'use client'

import { CartProvider } from "@/components/Cart/CartProviderComponent";
import { Button } from "@/components/ui/button";
import * as Dialog from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { decodeJwt } from 'jose'



export default function ActiveCartDialog() {

    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);

    const [tokenIsExpired, setTokenIsExpired] = useState(false);
    const [savedCartToken, setSavedCartToken] = useState<string | null>(null);
    const { ...CartContext } = useContext(CartProvider);

    useEffect(() => {

        const pathname = window.location.pathname;

        if (!CartContext.cartToken) {

            const savedCartToken = localStorage.getItem("cartToken");
            if (savedCartToken) {

                const { exp } = decodeJwt(savedCartToken)
                const isExpired = !exp || exp * 1000 <= Date.now();

                if (!isExpired) {
                    setSavedCartToken(savedCartToken)
                    setIsOpen(true);
                }
                else {

                    if (pathname === '/checkout') {
                        setSavedCartToken(savedCartToken)
                        return
                    }

                    localStorage.removeItem("cartToken")
                }
            }
            else {

                if (pathname === '/checkout') {
                    CartContext.handleGoToCheckout()
                        .then(result => {
                            router.push(result && result.success ? '/checkout' : '/checkout/precheck');
                        })
                    return
                }

                CartContext.setCartToken(null)
            }
        }
    }, []);

    return (
        <Dialog.Dialog {...{
            open: isOpen,
            onOpenChange: (open) => {
                if (!open) {
                    localStorage.removeItem("cartToken")
                    setIsOpen(false);
                }
                return;
            }
        }}>
            <Dialog.DialogOverlay className="bg-black/30 backdrop-blur-md" />
            <Dialog.DialogContent>
                <Dialog.DialogTitle>Return to secure checkout</Dialog.DialogTitle>
                <Dialog.DialogDescription>Would you like to return to your secure checkout session? If not, you'll still keep the items in the your cart.</Dialog.DialogDescription>
                <Button {...{
                    onClick: e => {
                        CartContext.setCartToken(savedCartToken);
                        setIsOpen(false);
                        router.push(`/checkout`)
                    }
                }}>Continue</Button>
                <Button {...{
                    variant: 'outline',
                    onClick: e => {
                        localStorage.removeItem("cartToken")
                        setIsOpen(false);
                    }
                }}>Close</Button>
            </Dialog.DialogContent>
        </Dialog.Dialog>
    );
}