
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface ApplePayButtonProps {
    applicationId: string;
    locationId: string;
    amount?: string | null;
    onTokenize: (token: string) => Promise<void>;
}

export default function ApplePayButton(props: ApplePayButtonProps) {

    const [applePay, setApplePay] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let active = true;

        async function initialize() {
            try {
                const payments = window.Square.payments(
                    props.applicationId,
                    props.locationId
                );

                const paymentRequest = payments.paymentRequest({
                    countryCode: "US",
                    currencyCode: "USD",
                    total: {
                        amount: props.amount,
                        label: "Terandina LLC",
                    },
                });

                const applePay = await payments.applePay(paymentRequest);

                if (active) setApplePay(applePay);

            } catch (error) {
                console.warn("Apple Pay unavailable:", error);
            }
        }

        initialize();

        return () => {
            active = false;
        };
    }, [props.applicationId, props.locationId, props.amount]);


    async function handleApplePay() {
        if (!applePay || loading) return;

        setLoading(true);

        try {
            const result = await applePay.tokenize();

            if (result.status !== "OK") {
                console.error("Apple Pay tokenization failed:", result.errors);
                return;
            }
            

            await props.onTokenize(result.token);
            
        } catch (error) {
            console.error("Apple Pay failed:", error);
        } finally {
            setLoading(false);
        }
    }


    if (!applePay) {
        return null;
    }


    return (
        <Button
            type="button"
            disabled={loading}
            onClick={handleApplePay}
            className="w-full h-12 p-0 overflow-hidden border-0 bg-transparent hover:bg-transparent"
            aria-label="Pay with Apple Pay"
        >
            <span className="apple-pay-button w-full h-12" />
        </Button>
    );
}
