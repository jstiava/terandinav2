
export const formatPrice = (priceInCents: number | null, currency: string): string => {

    try {

        if (priceInCents == 0) {
            return new Intl.NumberFormat(undefined, {
                style: "currency",
                currency,
            }).format(0);
        }

        if (!priceInCents || !currency) {
            return ""
        }

        return new Intl.NumberFormat(undefined, {
            style: "currency",
            currency,
        }).format(priceInCents / 100);

    }
    catch (err) {
        console.error(err);
        return "";
    }
}
