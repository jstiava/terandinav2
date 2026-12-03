'use client'

import { CartProvider } from "@/components/Cart/CartProviderComponent"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ArrowRightIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { prev } from "node_modules/cheerio/dist/esm/api/traversing"
import { useContext, useEffect, useState } from "react"

export default function CheckoutPrecheckPage() {

    const { ...CartContext } = useContext(CartProvider);
    const router = useRouter();
    const [state, setState] = useState<'stable' | 'loading' | 'done' | 'error'>('stable');

    const onClick = async () => {

        if (state == 'done') {
            setState('stable')
            return
        }
        else if (state == 'loading') {
            return
        }

        setState('loading')

        const result = await CartContext.handleGoToCheckout();
        router.push(result && result.success ? '/checkout' : '/checkout/precheck');

        setTimeout(() => {
            // setIsDrawerOpen(true);
            CartContext.close();
            setState('stable')
        }, 1000)

    }

    useEffect(() => {
        CartContext.close();
    }, []);

    return (
        <div className="flex min-h-screen w-full flex-col items-center">
            {/* Page header
      <header className="w-full max-w-[80rem] px-4 pt-[6rem] pb-8 sm:px-6 lg:px-8">
        <h1 className="font-canela text-3xl">
          Checkout
        </h1>
      </header> */}

            <div className="flex w-full h-[4rem] md:h-[10rem]"></div>

            {/* Checkout */}
            <main className="flex flex-col items-start justify-center w-full max-w-[40rem]  py-16 md:px-12 px-6 gap-4 md:border md:border-border md:shadow-md">

                <h1 {...{
                    className: "text-3xl font-black tracking-tight"
                }}>Checkout as guest</h1>

                <div className="flex flex-col gap-1 text-xs opacity-50">
                    <span>Enter your email address below to continue checkout as a guest. We'll use it to send your order confirmation and tracking updates.</span>
                </div>

                <Field>
                    <FieldLabel>Email address* <span className="opacity-30">Required</span></FieldLabel>
                    <FieldContent>
                        <Input {...{
                            className: "h-12 text-lg",
                            placeholder: "your-email@provider.com",
                            value: CartContext.checkoutDetails?.emailAddress ?? "",
                            onChange: e => CartContext.setCheckoutDetails(prev => ({
                                ...prev,
                                emailAddress: e.target.value ?? ""
                            })),
                            name: "email"
                            // value: notifyEmail ?? "",
                            // onChange: e => {
                            //     setNotifyEmail(e.target.value);
                            // }
                        }} />
                    </FieldContent>
                </Field>

                <Field orientation="horizontal">
                    <Checkbox id="newsletter" />
                    <div className="flex flex-col gap-1">
                        <FieldLabel htmlFor="newsletter">
                            Subscribe to newsletter <span className="opacity-30">(optional)</span>
                        </FieldLabel>
                        <p className="text-sm text-muted-foreground">
                            Receive occasional updates, new arrivals, and special offers.
                        </p>
                    </div>
                </Field>



                <Button {...{
                    disabled: !CartContext.checkoutDetails || !CartContext.checkoutDetails.emailAddress,
                    className: 'w-full h-12',
                    onClick
                }}>{state == 'loading' ? 'Securing your cart...' : <>Proceed to checkout <ArrowRightIcon /></>}</Button>

                <p className="text-center text-xs opacity-50">By confirming, you have read and accepted our privacy policy.</p>
            </main>
        </div>
    )
}
