'use client'

import { CartProvider } from '@/components/Cart/CartProviderComponent'
import { Button } from '@/components/ui/button'
import { RefObject, useContext, useState } from 'react' 
import { useRouter } from 'next/navigation'

export default function SquarePayNowButton({ cardRef }: { cardRef: RefObject<any> }) {

  const router = useRouter();
  const { ...CartContext } = useContext(CartProvider);
  const [state, setState] = useState<'stable' | 'loading' | 'done'>('stable');

  const handleConfirm = async (e: any) => {

    setState('loading');

    const card = cardRef.current

    const result = await CartContext.handlePayNow({
      card
    });

    if (!result.success) {
      setState('stable')
      alert(result.message)
    }

    console.log(result);

  }

  return (
    <Button
      {...{
        size: 'lg',
        className: 'w-full mt-4  bg-black',
        onClick: handleConfirm,
        disabled: !cardRef || !cardRef.current,
      }}
    >
      {state == 'loading' ? (<div
        {...{
          className:
            'h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white',
        }}
      />) : (<>Pay Now</>)}
    </Button>
  )
}
