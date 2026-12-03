'use client'
import { Button } from '@/components/ui/button'
import SquarePaymentBox from './SquarePaymentBox'
import StripeLocationAndTaxField from './StripeLocationAndTaxField'
import * as Accordion from '@/components/ui/accordion'
import { CircleCheck, MinusIcon, PlusIcon } from 'lucide-react'
import { useContext, useEffect, useRef, useState } from 'react'
import { CartProvider, SHIPPING_OPTIONS } from '@/components/Cart/CartProviderComponent'
import PickupDeliveryOptions from '../(frontend)/product/[slug]/PickupDeliveryOptions'
import { useRouter } from 'next/navigation'
import { patchPaymentIntentWithTaxes } from './patchPaymentIntentWithTaxes'
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import ApplePayButton from '@/app/(session)/(frontend)/product/[slug]/ApplePayButton'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/utilities/ui'
import CheckoutSummaryAside from '@/app/(session)/checkout/CheckoutSummaryAside'
import { formatPrice } from '@/collections/Products/formatPrice'
import { Elements, PaymentElement } from '@stripe/react-stripe-js'
import StripeElements from '@/app/(session)/checkout/StripeElements'

const NATIVE_SUN_MERRILLVILLE_ADDRESS = {
  line1: '1978 Southlake Mall',
  line2: '#144',
  city: 'Merrillville',
  country: 'US',
  postal_code: '46410',
  state: 'IN',
}

const CHECKOUT_PROCESS_PROGRESSION = [
  'confirm_cart',
  'contact_info',
  'pickup_delivery_details',
  'payment_information',
]

export default function CheckoutProcessAccordion() {

  const router = useRouter();
  const { ...CartContext } = useContext(CartProvider);

  const [value, setValue] = useState(0)
  const [confirmLocationProcessState, setConfirmLocationProcessState] = useState<
    'stable' | 'loading' | 'done'
  >('stable');


  useEffect(() => {
    CartContext.close();
  }, []);


  const handleConfirmPickupMethod = async () => {
    setConfirmLocationProcessState('loading')

    if (!CartContext.cart) {
      alert('The cart is empty!')
      setConfirmLocationProcessState('stable')
      return
    }

    if (CartContext.checkoutDetails?.pickup == 'delivery' && (!CartContext.checkoutDetails)) {
      alert('No address on the delivery')
      setConfirmLocationProcessState('stable')
      return
    }

    if (!CartContext.checkoutDetails?.paymentIntentId) {
      alert('No payment intent id.')
      setConfirmLocationProcessState('stable')
      return
    }

    if (!CartContext.cartToken) {
      alert('No cart token')
      setConfirmLocationProcessState('stable')
      return
    }

    if (!CartContext.checkoutDetails.billingAddress) {
      alert('No billing address')
      setConfirmLocationProcessState('stable')
      return
    }

    patchPaymentIntentWithTaxes({
      cartToken: CartContext.cartToken,
      deliveryTo:
        CartContext.checkoutDetails.pickup == 'pickup'
          ? {
            name: 'Native Sun LLC',
            address: NATIVE_SUN_MERRILLVILLE_ADDRESS,
            complete: true,
          }
          : CartContext.checkoutDetails.deliveryTo!,
      billingAddress: CartContext.checkoutDetails?.billingAddress,
      paymentIntentId: CartContext.checkoutDetails?.paymentIntentId,
    })
      .then((data) => {

        console.log(data)

        if (!data.success) {
          throw Error("Did not work out")
        }

        CartContext.setCheckoutDetails((prev) => {
          if (!prev) {
            return null
          }

          return {
            ...prev,
            tax: data.tax,
            totalDue: data.total,
          }
        })

        setTimeout(() => {
          setValue((prev) => prev + 1)
          setConfirmLocationProcessState('stable')
        }, 500);

      })
      .catch((err) => {
        alert('Could not get tax rate for purchase.')
        console.log(err)
      })
  }




  return (
    <div className="flex flex-col w-full p-0 max-w-[40rem]">


      <div className="flex flex-col gap-10 w-full h-fit py-8 px-3 pb-24 ">


        {/* TOP SPACER */}
        <div className="flex h-8"> </div>



        {/* Express checkout area */}
        <div className="flex w-full items-center flex-col gap-4">
          <span className='text-xs'>Express checkout</span>

          <div className="flex w-full items-center gap-2">
            <div className="flex flex-1 min-w-0">
              <ApplePayButton {...{
                applicationId: "sandbox-sq0idb-NZA_DL8678BtDG2ki0QzsA",
                amount: formatPrice(CartContext.checkoutDetails?.totalDue ?? 0, 'USD'),
                locationId: 'LJ04DKJQH79JM',
                onTokenize: async (token) => {
                  alert(token);
                  CartContext.handlePayNow({
                    token
                  });
                },
              }} />
            </div>
          </div>
          <hr className='w-full' />
        </div>



        <div className="flex flex-col w-full gap-4 ">
          <h2
            {...{
              className: 'text-xl font-bold tracking-tight',
            }}
          >
            Contact
          </h2>
          <Field
            {...{
              className: 'flex flex-col',
            }}
          >
            <FieldLabel>Email address</FieldLabel>
            <FieldContent {...{
              className: "flex flex-col gap-4"
            }}>
              <Input
                {...{
                  type: 'email',
                  className: "h-12 text-lg",
                  value: CartContext.checkoutDetails?.emailAddress ?? "",
                  onChange: (e) => {
                    CartContext.setCheckoutDetails((prev) => {
                      if (!prev) {
                        return null
                      }

                      return {
                        ...prev,
                        emailAddress: e.target.value,
                      }
                    })
                  },
                }}
              />
              <Field {...{
                orientation: "horizontal",
              }}>
                <Checkbox {...{
                  id: "send-marketing-emails",
                  checked: CartContext.checkoutDetails?.isSendMeMarketingEmails ?? false,
                  onCheckedChange: (checked) => CartContext.setCheckoutDetails(prev => ({
                    ...(prev ?? {}),
                    isSendMeMarketingEmails: checked == true
                  }))
                }} />
                <FieldLabel htmlFor="send-marketing-emails">
                  Send me marketing emails too.
                </FieldLabel>
              </Field>
            </FieldContent>
          </Field>
        </div>

        <div className="flex flex-col w-full gap-4 ">
          <h2
            {...{
              className: 'text-xl font-bold tracking-tight',
            }}
          >
            Delivery
          </h2>
          <div className="flex w-fill flex-col h-fit gap-2 ">
            <PickupDeliveryOptions />
            {!CartContext.checkoutDetails && <span>No payment intent.</span>}
            <div className='block'>
              {CartContext.checkoutDetails && (
                <div className="flex flex-col gap-4">
                  <StripeElements {...{
                    paymentIntent: CartContext.checkoutDetails,
                  }}>
                    <StripeLocationAndTaxField
                      {...{
                        onChange: (e) => {
                          CartContext.setCheckoutDetails((prev) => {
                            return {
                              ...(prev ?? {}),
                              billingAddress: {
                                ...e.value,
                                complete: e.complete,
                              },
                              deliveryTo: {
                                ...e.value,
                                complete: e.complete,
                              },
                              isShippingSameAsBillingAddress: true
                            }
                          });
                        }
                      }}
                    />
                  </StripeElements>
                </div>
              )}
            </div>
          </div>

        </div>



        <div className="flex flex-col w-full gap-4 ">
          <h2
            {...{
              className: 'text-xl font-bold tracking-tight',
            }}
          >
            Shipping options
          </h2>
          <div className="flex w-fill flex-col h-fit gap-2 ">
            <RadioGroup {...{
              className: "flex flex-col w-full",
              defaultValue: 'ground',
              orientation: "vertical",
              value: CartContext.checkoutDetails?.shipping_option ?? ""
            }}>

              {SHIPPING_OPTIONS.map(option => {

                const isSelected = option.value == CartContext.checkoutDetails?.shipping_option;

                return (
                  <FieldLabel key={option.value} {...{
                    className: cn('!rounded-xl',
                      isSelected && 'border-primary bg-primary/5 ring-1 ring-primary'
                    ),
                    htmlFor: option.value,
                    onClick: e => {
                      CartContext.setCheckoutDetails(prev => ({
                        ...prev,
                        shipping_option: option.value
                      }))
                    }
                  }} >
                    <Field {...{
                      id: option.value,
                      orientation: 'horizontal',
                      className: "!p-3"
                    }}>
                      <FieldContent className='gap-0' >
                        <FieldTitle>{option.name}</FieldTitle>
                        <FieldDescription className='text-xs'>
                          {option.priceInCents == 0 ? 'Free' : formatPrice(option.priceInCents, 'usd')}<br />{option.description}
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem {...{
                        value: option.value,
                        id: option.value,
                        className: 'rounded-xl'
                      }}
                      />
                    </Field>
                  </FieldLabel>
                )
              })}

            </RadioGroup>
          </div>

        </div>

        <div className="flex flex-col md:hidden px-4">
          <CheckoutSummaryAside />
        </div>

        <div className="flex flex-col w-full gap-4 ">
          <h2
            {...{
              className: 'text-xl font-bold tracking-tight',
            }}
          >
            Payment
          </h2>
          <div className="flex w-fill flex-col h-fit gap-2 ">
            <SquarePaymentBox
              {...{
                amount: CartContext.checkoutDetails?.totalDue ?? 0,
              }}
            />
          </div>
        </div>

        {/* <div className="flex flex-col w-full gap-4 ">
          <h2
            {...{
              className: 'text-xl font-bold tracking-tight',
            }}
          >
            Stripe Payment
          </h2>
          <div className="flex w-fill flex-col h-fit gap-2 ">
            <StripeElements {...{
              paymentIntent: CartContext.checkoutDetails,
            }}>
              <PaymentElement
                id="stripe-payment-element"
                options={{
                  layout: {
                    type: "accordion",
                    defaultCollapsed: false,
                    spacedAccordionItems: true,
                  },
                  wallets: {
                    applePay: "auto",
                    googlePay: "never"
                  }
                }}
              />
            </StripeElements>
          </div>
        </div> */}

      </div>

    </div>
  )
}
