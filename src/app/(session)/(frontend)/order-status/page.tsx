import { Check, Clock3, MapPin } from "lucide-react";
import { getPayload } from "payload";
import configPromise from '@payload-config'
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import TrackingTimeline from "@/app/(session)/(frontend)/order-status/TrackingTimeline";
import { Product } from "@/payload-types";
import ProductCard from "@/app/(session)/(frontend)/products/ProductCard";
import ProductCardAfterCheckout from "@/app/(session)/(frontend)/products/ProductCardAfterCheckout";
import { StripeLocationDetails } from "@/components/Cart/CartProviderComponent";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/collections/Products/formatPrice";
import { createHash } from "crypto";



export default async function OrderConfirmationAndStatusPage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string }>
}) {

    const { token } = await searchParams;

    if (!token) {
        notFound();
    }

    const payload = await getPayload({ config: configPromise });

    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex')

    const orders = await payload.find({
        collection: "orders",
        depth: 2,
        where: {
            orderTrackingToken: {
                equals: tokenHash
            }
        }
    });

    if (!orders || orders.docs.length == 0) {
        notFound();
    }

    const order = orders.docs[0];

    const delivery_to = order.delivery_to as StripeLocationDetails;
    const billingAddress = order.billingAddress as StripeLocationDetails;

    return (


        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 min-h-screen">

            <div className="flex w-full h-[5rem] " />

            {/* Confirmation */}
            <section className="mx-auto max-w-2xl text-center">
                <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-primary text-background">
                    <Check className="size-7" strokeWidth={2.5} />
                </div>

                <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    Thank you for your order
                </p>

                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl font-canela">
                    Your order is confirmed.
                </h1>

                <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
                    We&apos;ve received your order. Please check <span className="font-bold">{order.emailAddress}</span> for a confirmation email.
                </p>

                <div className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <span>Order {order.id}</span>
                    <span>•</span>
                    <span>{new Date(order.createdAt).toDateString()}</span>
                </div>
            </section>

            {/*  */}
            <div className="flex flex-col gap-4 w-full py-12 items-center ">
                <div className="flex flex-col w-full max-w-[45rem] gap-6">
                    {/* Tracking */}
                    <Card className="overflow-hidden">
                        <CardHeader className="border-b bg-muted/30 px-5 py-5 sm:px-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <CardTitle className="text-lg">
                                        Shipment tracking
                                    </CardTitle>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Your package is being prepared.
                                    </p>
                                </div>

                                <Badge variant="secondary" className="w-fit">
                                    Preparing
                                </Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="px-5 py-6 sm:px-6">
                            {/* @ts-ignore */}
                            <TrackingTimeline currentStep={1} shippedToDescription={`Package set for delivery to ${order.delivery_to.address.line1}, ${order.delivery_to.address.city}, ${order.delivery_to.address.state}`} />

                        </CardContent>
                    </Card>

                    {/* Items */}
                    <Card>
                        <CardHeader className="px-5 py-5 sm:px-6">
                            <CardTitle className="text-lg">Your order</CardTitle>
                        </CardHeader>

                        <CardContent className="px-5 pb-5 sm:px-6">
                            <div className="flex w-full flex-wrap gap-4">
                                {order.cart?.map((item, i) => {

                                    const product = (item.product) as Product;

                                    const chosenSize = item.size ? product.sizes?.find(x => x.id == item.size) : null

                                    if (!item.id || !item.quantity) {
                                        return <span key={i} className="text-red-400">Could not load product</span>
                                    }

                                    return (
                                        <ProductCardAfterCheckout key={item.id} {...{
                                            // id: item.id,
                                            product,
                                            quantity: item.quantity,
                                            // size: chosenSize ?? null,
                                            // totalQuantity: item.quantity,
                                            // quantity: item.quantity
                                        }} />
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Shipping address */}
                    <Card>
                        <CardHeader className="px-5 py-5 sm:px-6">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <MapPin className="size-4" />
                                Shipping address
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="px-5 pb-5 sm:px-6">
                            <address className="not-italic text-sm leading-6 text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    {delivery_to.firstName}{' '}
                                    {delivery_to.lastName}
                                </span>
                                <br />
                                {delivery_to.address.line1}
                                {delivery_to.address.line2 && (
                                    <>
                                        <br />
                                        {delivery_to.address.line2}
                                    </>
                                )}
                                <br />
                                {delivery_to.address.city},{' '}
                                {delivery_to.address.state}{' '}
                                {delivery_to.address.postal_code}
                            </address>
                        </CardContent>
                    </Card>

                    <Card className="lg:sticky lg:top-6">
                        <CardHeader className="px-5 py-5 sm:px-6">
                            <CardTitle className="text-lg">Order summary</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-4 px-5 pb-6 sm:px-6">
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Subtotal
                                    </span>

                                    <Money>{formatPrice(order.totalPreTaxValueInCents ?? 0, 'USD')}</Money>
                                </div>

                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">
                                        Shipping
                                    </span>

                                    <Money>Free</Money>
                                </div>

                                <div className="flex justify-between gap-4">
                                    <span className="text-muted-foreground">Tax</span>

                                    <Money>{formatPrice(order.taxesAddedInCents ?? 0, 'USD')}</Money>
                                </div>
                            </div>

                            <Separator />

                            <div className="flex items-baseline justify-between gap-4">
                                <span className="font-medium">Total</span>

                                <Money className="text-xl font-semibold">
                                    <Money>{formatPrice(order.totalSaleInCents ?? 0, 'USD')}</Money>
                                </Money>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="rounded-lg bg-muted/40 p-4">
                        <div className="flex gap-3">
                            <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                            <div>
                                <p className="text-sm font-medium">
                                    We&apos;ll keep you updated
                                </p>

                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                    You&apos;ll receive an email with tracking
                                    information as soon as your order ships.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


        </div>

    )
}


function Money({
    children,
    className = '',
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <span className={`tabular-nums ${className}`}>
            {children}
        </span>
    )
}