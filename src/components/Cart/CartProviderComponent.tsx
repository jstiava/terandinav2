'use client'

import handleCompleteSquarePayment from "@/app/(session)/(frontend)/checkout/handleCompleteSquarePayment";
import handlePackageAndLockCart from "@/app/(session)/(frontend)/checkout/handlePackageAndLockCart";
import { createInitialPaymentIntent } from "@/app/(session)/(frontend)/checkout/createInitialPaymentIntent";
import { Product } from "@/payload-types";
import { createContext, Dispatch, JSX, RefObject, SetStateAction, useEffect, useState } from "react"
import { useRouter } from "next/navigation";


export type ProductType = {
    id: string,
    size: string | null | undefined,
    quantity: number,
    product: Product,
};

export type CheckoutDetailsType = {
    pickup: 'pickup' | 'delivery',
    isSendMeMarketingEmails: boolean | null,
    isShippingSameAsBillingAddress: boolean | null,
    emailAddress: string | null,
    billingAddress: StripeLocationDetails | null,
    deliveryTo: StripeLocationDetails | null,
    paymentIntentId?: string,
    clientSecret?: string | null,
    totalDue: number,
    tax?: number,
    subtotal: number,
}

export type StripeLocationDetails = {
    "emailAddress"?: string | null,
    "name"?: string | null,
    "firstName"?: string | null,
    "lastName"?: string | null,
    phone?: string | null,
    "address": { "line1": string | null, "line2": string | null, "city": string | null, "country": string, "postal_code": string | null, "state": string | null },
    "complete": boolean
}

export type SearchQuery = {
    query?: string | null,
    sortBy?: string | null,
    order?: 'asc' | 'dec' | null,
    categories?: string[],
    sizes?: string[],
    colors?: string[]
}

export const CartProvider = createContext<{
    cart: ProductType[] | null;
    add: (props: { item: ProductType, isChangeCart?: boolean }) => ProductType[] | null;
    remove: (props: {
        product_id: string,
        size?: string | null
    }) => boolean;
    get: (props: {
        product_id: string, size: any
    }) => ProductType | null;
    swap: (props: {
        product_id: string,
        size: any,
        item: ProductType
    }) => void;
    clear: () => void;
    close: () => void;
    open: () => void;
    isLocked: boolean;
    cartToken: string | null;
    setCartToken: Dispatch<SetStateAction<string | null>>,
    isOpen: boolean;

    checkoutDetails: Partial<CheckoutDetailsType> | null,
    setCheckoutDetails: Dispatch<SetStateAction<Partial<CheckoutDetailsType> | null>>,

    searchQuery: SearchQuery | null,
    setSearchQuery: Dispatch<SetStateAction<SearchQuery | null>>,

    handleGoToCheckout: (props?: {
        cart?: ProductType[]
    }) => Promise<{ success: boolean, message: string }>
    handlePayNow: (props: {
        card: any
    }) => Promise<{ success: boolean, message: string, }>

    // @ts-ignore
}>(null);



export default function CartProviderComponent({ children }: {
    children: JSX.Element
}) {

    const router = useRouter();
    const [cartToken, setCartToken] = useState<string | null>(null);
    const [isLocked, setIsLocked] = useState(false);
    const [searchQuery, setSearchQuery] = useState<SearchQuery | null>(null);
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [cart, setCart] = useState<ProductType[] | null>(null);
    const [checkoutDetails, setCheckoutDetails] = useState<Partial<CheckoutDetailsType> | null>(null);

    useEffect(() => {
        if (cartToken) {
            setIsLocked(true);
        }
    }, [cartToken])

    useLocalStorageCartToken({
        cartToken, setCartToken
    });

    useLocalStorageCartEffect({
        cart, setCart
    });

    useLocalStorageCheckoutDetailsEffect({
        checkoutDetails, setCheckoutDetails
    })

    useLocalStorageSearchResults({
        searchQuery,
        setSearchQuery
    })

    const clear = () => {
        setCart([]);
    }

    const add = ({ item, isChangeCart = true }: { item: ProductType, isChangeCart?: boolean }) => {

        const existingItem = get({
            product_id: item.product.id,
            size: item.size
        });

        if (existingItem) {
            return null;
        }

        if (isChangeCart) {
            setCart(prev => {
                return prev ? [...prev, item] : [item];
            })
        }
        
        return cart ? [...cart, item] : [item]

    }

    const remove = (props: {
        product_id: string,
        size?: string | null
    }) => {

        setCart(prev => {
            if (!prev) {
                return [];
            }
            const filtered = [...prev].filter(x => {
                return !(x.id == props.product_id && x.size == props.size)
            })
            return filtered;
        })
        return false;
    }

    const get = (props: {
        product_id: string, size: any
    }) => {

        if (!cart) {
            return null;
        }

        return cart.find(x => x.product.id == props.product_id && x.size == props.size) || null;
    }

    const swap = (props: {
        product_id: string, size: any,
        item: ProductType
    }) => {

        setCart((prev) => {

            if (!prev) {
                setCart([props.item]);
                return null;
            }

            const index = prev.findIndex(
                p => p.product.id == props.product_id && p.size == props.size.id
            );

            if (index === -1) {
                return [...prev, props.item];
            }

            return [...prev.map((p, i) => i === index ? props.item : p)];
        })

        return;
    }

    const close = () => {
        setIsOpen(false);
    }

    const open = () => {
        setIsOpen(true);
    }

    const handleGoToCheckout = async (props: {
        cart?: ProductType[]
    } = {}) => {

        if (!checkoutDetails || !checkoutDetails.emailAddress) {
            return {
                success: false,
                message: "Need checkout details"
            };
        }

        const theCart = props.cart ?? cart;
        setCart(theCart);

        const result = await handlePackageAndLockCart({
            cart: theCart,
            checkoutDetails,
        });

        if (!result || result.success == false) {
            return {
                success: false,
                message: "Something weng wrong"
            }
        }

        setCartToken(result.token)
        setIsLocked(true);

        const paymentIntent = await createInitialPaymentIntent({
            totalPreTaxValueInCents: result.totalPreTaxValueInCents,
            idempotencyKey: result.order_id
        });


        setCheckoutDetails(prev => ({
            ...prev,
            ...paymentIntent
        }));

        return {
            success: true,
            message: "Proceed to checkout"
        }
    }

    const handlePayNow = async (props: {
        card: any
    }) => {

        try {

            if (!cartToken) {
                return {
                    success: false,
                    message: "Invalid or missing cart token"
                };
            }

            if (!checkoutDetails || !checkoutDetails?.totalDue) {
                return {
                    success: false,
                    message: "No checkout details provided"
                }
            }

            const squareBillingContact = {
                givenName: checkoutDetails.billingAddress?.firstName,
                familyName: checkoutDetails.billingAddress?.lastName,
                // phone: CartContext.phone_number,
                addressLines: [
                    checkoutDetails.billingAddress?.address.line1,
                    checkoutDetails.billingAddress?.address.line2,
                ].filter(Boolean),
                city: checkoutDetails.billingAddress?.address.city,
                state: checkoutDetails.billingAddress?.address.state,
                postalCode: checkoutDetails.billingAddress?.address.postal_code,
                countryCode: checkoutDetails.billingAddress?.address.country,
                email: checkoutDetails.billingAddress?.emailAddress,
            }

            const paymentReadyPayload = {
                amount: (checkoutDetails?.totalDue / 100).toFixed(2),
                currencyCode: 'USD',
                billingContact: squareBillingContact,
                intent: 'CHARGE',
                customerInitiated: true,
                sellerKeyedIn: false,
            }

            const tokenResult = await props.card.tokenize(paymentReadyPayload)

            const result = await handleCompleteSquarePayment({
                token: cartToken,
                sourceId: tokenResult.token,
            });

            if (!result.success || !result.orderTrackingToken) {
                throw Error("Did not work out")
            }

            setCartToken(null);
            localStorage.removeItem("cartToken")
            router.push(`/order-status?token=${result.orderTrackingToken}`)

            return {
                success: true,
                message: "Payment successful"
            }

        }
        catch (err) {
            return {
                success: false,
                message: "Something went wrong"
            }
        }


    }

    if (!cart) {
        return (
            <div className="flex items-center justify-center w-screen h-screen">
                <span>Loading...</span>
            </div>
        )
    }

    return (
        <CartProvider.Provider value={{
            cart, clear, add, remove, get, close, isOpen, open, checkoutDetails, setCheckoutDetails, swap, searchQuery, setSearchQuery, handleGoToCheckout, isLocked, handlePayNow, cartToken, setCartToken
        }}>
            {children}
        </CartProvider.Provider>
    )
}


const useLocalStorageCheckoutDetailsEffect = ({ checkoutDetails, setCheckoutDetails }: {
    checkoutDetails: Partial<CheckoutDetailsType> | null,
    setCheckoutDetails: Dispatch<SetStateAction<Partial<CheckoutDetailsType> | null>>,
}) => {

    useEffect(() => {
        if (!checkoutDetails) {
            const savedValue = localStorage.getItem("checkoutDetails");
            if (savedValue) {
                setCheckoutDetails(JSON.parse(savedValue));
            }
            else {
                setCheckoutDetails({
                    pickup: 'delivery'
                })
            }
        }
    }, [])

    useEffect(() => {
        if (!checkoutDetails) {
            return;
        }

        localStorage.setItem("checkoutDetails", JSON.stringify(checkoutDetails))

    }, [checkoutDetails])
}


const useLocalStorageCartToken = ({ cartToken, setCartToken }: {
    cartToken: string | null,
    setCartToken: Dispatch<SetStateAction<string | null>>,
}) => {

    useEffect(() => {
        if (!cartToken) {
            return;
        }
        localStorage.setItem("cartToken", cartToken)

    }, [cartToken])
}



const useLocalStorageCartEffect = ({ cart, setCart }: {
    cart: ProductType[] | null,
    setCart: Dispatch<SetStateAction<ProductType[] | null>>,
}) => {

    useEffect(() => {
        if (!cart) {
            const savedCart = localStorage.getItem("cart");
            if (savedCart) {
                setCart(JSON.parse(savedCart));
            }
            else {
                setCart([])
            }
        }
    }, [])

    useEffect(() => {
        if (!cart) {
            return;
        }
        localStorage.setItem("cart", JSON.stringify(cart))

    }, [cart])
}


const useLocalStorageSearchResults = ({ searchQuery, setSearchQuery }: {
    searchQuery: SearchQuery | null,
    setSearchQuery: Dispatch<SetStateAction<SearchQuery | null>>,
}) => {

    useEffect(() => {
        if (!searchQuery) {
            const savedValue = localStorage.getItem("searchQuery");

            try {
                if (savedValue) {
                    const parsed = JSON.parse(savedValue);

                    if (typeof parsed === "object") {
                        setSearchQuery(parsed)
                    } else {
                        setSearchQuery({});
                        localStorage.setItem("searchQuery", JSON.stringify({}))
                    }
                }
                else {
                    setSearchQuery({})
                }
            }
            catch (err) {
                setSearchQuery({})
            }
        }
    }, [])

    useEffect(() => {
        if (!searchQuery) {
            return;
        }
        localStorage.setItem("searchQuery", JSON.stringify(searchQuery))

    }, [searchQuery])
}
