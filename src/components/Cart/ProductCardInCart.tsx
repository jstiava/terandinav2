import { formatPrice } from "@/collections/Products/formatPrice";
import { CartProvider } from "@/components/Cart/CartProviderComponent";
import ImageWithSkeleton from "@/components/ImageWithSkeleton";
import { Button } from "@/components/ui/button";
import { Product } from "@/payload-types";
import { Minus, PlusIcon, XIcon } from "lucide-react";
import { useContext } from "react";



export default function ProductCardInCart(props: {
    id: string,
    product: Product,
    size: NonNullable<Product["sizes"]>[number] | null,
    totalQuantity: number,
    quantity: number,
    unitPriceInCents: number
}) {

    const { ...CartContext } = useContext(CartProvider);

    const sizeId = props.size?.id;

    if (!sizeId) {
        return (
            <div className="flex w-full p-4 text-red-400">
                <span className="font-bold">Something went wrong</span>
            </div>
        )
    }

    return (
        <div

            {...{
                id: props.id,
                className: "relative flex w-full gap-4 p-6 border rounded-sm"
            }}>
            <div className="flex flex-1 gap-4 min-w-0">
                <ImageWithSkeleton {...{
                    className: "flex size-24 sm:size-36 aspect-square bg-border bg-cover bg-center bg-no-repeat",
                    src: props.product.images && props.product.images.length > 0 ? (props.product.images[0].image as any).url : "",
                    alt: props.product.images && props.product.images.length > 0 ? (props.product.images[0].image as any).alt : ""
                }} />
                <div className="flex flex-col gap-2 text-xs w-full">
                    <span {...{
                        className: "uppercase max-w-[60%] sm:max-w-unset"
                    }}>{props.product.name}</span>
                    <span >{props.size?.label == 'custom' ? props.size.customLabel : defaultSizeToPlaintext(props.size?.label ?? props.size?.customLabel ?? props.size?.id ?? "No size label")}</span>

                    <div className="flex items-center w-full flex-wrap gap-2 pt-2">
                        {props.totalQuantity > 1 && (
                            <>
                                <Button {...{
                                    variant: "outline",
                                    disabled: CartContext.isLocked || props.quantity <= 1,
                                    className: "w-fit text-xs p-0 gap-1 flex items-center rounded-full aspect-square",
                                    onClick: e => {
                                        CartContext.swap({
                                            product_id: props.product.id,
                                            size: props.size,
                                            item: {
                                                id: props.product.id,
                                                product: props.product,
                                                size: sizeId,
                                                quantity: props.quantity - 1,
                                                unitPriceInCents: props.unitPriceInCents
                                            }
                                        });
                                    }
                                }}><Minus /></Button>

                                <span className="w-4 text-center">{props.quantity}</span>

                                <Button {...{
                                    variant: "outline",
                                    disabled: CartContext.isLocked || props.quantity == props.totalQuantity,
                                    className: "w-fit text-xs p-0 gap-1 flex items-center rounded-full aspect-square",
                                    onClick: e => {
                                        CartContext.swap({
                                            product_id: props.product.id,
                                            size: props.size,
                                            item: {
                                                id: props.product.id,
                                                product: props.product,
                                                size: sizeId,
                                                quantity: props.quantity + 1,
                                                unitPriceInCents: props.unitPriceInCents
                                            }
                                        })
                                    }
                                }}><PlusIcon /></Button>
                            </>
                        )}

                    </div>
                </div>
            </div>

            <div className="absolute top-6 right-4 flex flex-col w-fit items-end text-xs gap-0">
                {props.quantity == 1 ? (
                    <span className="font-bold">{props.product.prices && props.product.prices.length > 0 ? formatPrice(props.product.prices[0].amount * 100 * props.quantity, props.product.prices[0].currency) : "--"}</span>
                ) : (
                    <>
                        <span>{props.quantity}  x  {props.product.prices && props.product.prices.length > 0 ? formatPrice(props.product.prices[0].amount * 100, props.product.prices[0].currency) : "--"}</span>
                        <span className="font-bold">{props.product.prices && props.product.prices.length > 0 ? formatPrice(props.product.prices[0].amount * 100 * props.quantity, props.product.prices[0].currency) : "--"}</span>
                    </>
                )}
                <Button {...{
                    variant: "link",
                    disabled: CartContext.isLocked,
                    className: "w-fit text-xs p-0 gap-1 flex items-center rounded-full",
                    onClick: e => {

                        CartContext.remove({
                            product_id: props.product.id,
                            size: props.size?.id
                        })

                        if ((CartContext.cart?.length ?? 0) <= 1) {
                            CartContext.close();
                        }
                    }
                }}><XIcon /> Remove</Button>
            </div>


        </div>
    )
}


export const defaultSizeToPlaintext = (target: string) => {

    try {
        const DEFAULT_CONVERSION_VALUES = {
            "extra-small": "Extra small",
            "small": "Small",
            "medium": "Medium",
            "large": "Large",
            "extra-large": "Extra large",
            "extra-extra-large": "Extra extra large"
        }

        // @ts-ignore
        return DEFAULT_CONVERSION_VALUES[target];
    }
    catch (err) {
        return target
    }
}