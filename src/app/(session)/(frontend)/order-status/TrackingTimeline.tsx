
import {
  Check,
  Package,
  Truck,
  MapPin,
  Clock3,
  ArrowLeft,
} from 'lucide-react'


export default function TrackingTimeline(props: {
  currentStep: number,
  shippedToDescription: string
}) {

  const TRACKING_STEPS = [
    {
      id: 'confirmed',
      title: 'Order confirmed',
      description: 'Your order has been received.',
      icon: Check,
    },

    {
      id: 'preparing',
      title: 'Preparing your order',
      description: 'We are getting your items ready to ship.',
      icon: Package,
    },
    {
      id: 'shipped',
      title: 'Shipped',
      description: props.shippedToDescription,
      icon: Truck,
    },
    {
      id: 'delivered',
      title: 'Delivered',
      description: 'Your package has arrived.',
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-0">
      {TRACKING_STEPS.map((step, index) => {
        const Icon = step.icon
        const completed = index <= props.currentStep
        const current = index === props.currentStep
        const last = index === TRACKING_STEPS.length - 1

        return (
          <div key={step.id} className="relative flex gap-4">
            {!last && (
              <div
                className={[
                  'absolute left-[17px] top-9 h-[calc(100%-8px)] w-px',
                  index < props.currentStep
                    ? 'bg-foreground'
                    : 'bg-border',
                ].join(' ')}
              />
            )}

            <div
              className={[
                'relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border',
                completed
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-background text-muted-foreground',
                current && 'ring-4 ring-muted',
              ].join(' ')}
            >
              <Icon className="size-4" strokeWidth={2.25} />
            </div>

            <div className="pb-8 pt-1">
              <p
                className={[
                  'text-sm font-medium',
                  completed
                    ? 'text-foreground'
                    : 'text-muted-foreground',
                ].join(' ')}
              >
                {step.title}
              </p>

              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}