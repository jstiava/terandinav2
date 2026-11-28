import { formatPrice } from "@/collections/Products/formatPrice"
import ImageWithSkeleton from "@/components/ImageWithSkeleton"
import { Product } from "@/payload-types"
import { cn } from "@/utilities/cn"



export default function ProductCardAfterCheckout({ product, className, style = {}, disabledTitleIndent = false, quantity, ...rest}: {
    product: Product,
    className?: string,
    style?: any,
    disabledTitleIndent?: boolean,
    quantity: number
}) {
    
    return (
        <div {...{
            className: cn(
                'flex w-1/2 md:w-1/4 p-4 pb-8 normal-case text-xs',
                className,
                style
            ),
            'data-block-id': product.id
        }}>
            <a
                {...{
                    href: `/product/${product.slug}`,
                    className: cn(
                        "group flex flex-col gap-3 h-fit w-full",
                    ),
                }}>

                <ImageWithSkeleton {...{
                    className: "relative flex aspect-square w-full h-fit bg-border bg-cover bg-center bg-no-repeat",
                    src: product.images && product.images.length > 0 ? (product.images[0]?.image as any).url : "",
                    alt: product.images && product.images.length > 0 ? (product.images[0]?.image as any).alt : ""
                }} />

                <div className={cn("flex flex-col w-full", !disabledTitleIndent && 'md:pr-10')}>
                    <span {...{
                        className: "font-archivo group-hover:underline"
                    }}><span className="font-bold">{quantity}</span> x {product.name}</span>

                </div>
            </a>
        </div>
    )
}