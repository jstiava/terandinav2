'use server'

import { generateShippoShipment } from "@/app/(session)/(frontend)/checkout/generateShippoShipment";
import { CheckoutDetailsType } from "@/components/Cart/CartProviderComponent";
import { ParcelCreateRequest } from "shippo";


export const getShippoShipment = async (props: {
    addressFrom: {
        name: string,
        street1: string,
        street2: string,
        city: string,
        country: string,
        zip: string,
        state: string,
    }
    checkoutDetails: Partial<CheckoutDetailsType>,
    parcels: ParcelCreateRequest[]
}) => {

    // const { addressFrom = {
    //     name: "Native Sun LLC",
    //     street1: '1978 Southlake Mall',
    //     street2: '#144',
    //     city: 'Merrillville',
    //     country: 'US',
    //     zip: '46410',
    //     state: 'IN',
    // }, checkoutDetails } = props;

    const shipment = await generateShippoShipment({
        addressFrom: props.addressFrom,
        addressTo: {
            name: props.checkoutDetails.deliveryTo!.name ?? '',
            street1: props.checkoutDetails.deliveryTo!.address.line1 ?? '',
            street2: props.checkoutDetails.deliveryTo!.address.line2 ?? '',
            city: props.checkoutDetails.deliveryTo!.address.city!,
            country: props.checkoutDetails.deliveryTo!.address.country!,
            zip: props.checkoutDetails.deliveryTo!.address.postal_code!,
            state: props.checkoutDetails.deliveryTo!.address.state!,
        },
        parcels: props.parcels
    });

    return shipment;
}
