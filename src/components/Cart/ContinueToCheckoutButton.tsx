'use client'

import { Button } from '@/components/ui/button'
import { useContext, useEffect, useState } from 'react'
import { CartProvider } from '@/components/Cart/CartProviderComponent'
import { CheckIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import handlePackageAndLockCart from '@/app/(session)/checkout/handlePackageAndLockCart'
import { decodeJwt } from 'jose'

export default function ContinueToCheckoutButton() {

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

        setState('loading');

        if (CartContext.cartToken) {
            const { exp } = decodeJwt(CartContext.cartToken)
            const isExpired = !exp || exp * 1000 <= Date.now();

            if (!isExpired) {
                if (!isExpired) {
                    router.push('/checkout');
                }
            }
        }

        const result = await CartContext.handleGoToCheckout();

        router.push(result && result.success ? '/checkout' : '/checkout/precheck');

    }

    useEffect(() => {
        if (!CartContext.isOpen) {
            setState('stable');
        }
    }, [CartContext.isOpen])

    return (
        <div className="flex gap-1 w-full flex-col">
            <Button {...{
                className: "w-full h-12",
                size: 'lg',
                disabled: (!CartContext.cart || CartContext.cart.length === 0),
                onClick
            }}>
                {state == 'stable' && 'Continue to Checkout'}
                {state == 'loading' && (
                    <div
                        {...{
                            className:
                                'h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white',
                        }}
                    />
                )}
                {state == 'done' && (
                    <>
                        <CheckIcon />
                        Continued to checkout
                    </>
                )}
                {/* {message && <span className='text-xs text-red-400'>{message}</span>} */}
            </Button>
        </div>
    )

}
