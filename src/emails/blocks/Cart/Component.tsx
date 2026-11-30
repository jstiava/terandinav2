import { ProductType } from "@/components/Cart/CartProviderComponent";
import { PROD_WEBSITE_URI } from "@/emails/templates/VerificationEmail";
import { Media } from "@/payload-types";
import { Section, Row, Column, Img, Heading, Text } from "@react-email/components";



export default function EmailCartBlock(props: {
    variables: any
}) {

    console.count('Cart: component entered')

    if (!props.variables['order:cart']) {
        return <Text>Your cart has no items.</Text>;
    }

    return (
        <Section className="py-10 px-10">

            {(props.variables['order:cart'] as ProductType[]).map(item => {

                const chosenSize = item.product.sizes?.find(x => x.id == item.size)

                return (
                    <Row key={item.id}>
                        <Column {...{
                            className: 'w-[146px]'
                        }}>
                            <Img {...{
                                src: item.product.images && item.product.images.length > 0 ? `${PROD_WEBSITE_URI}${(item.product.images[0].image as Media).sizes?.medium?.url}` : '',
                                alt: item.product.name,
                                className: 'float-left',
                                width: "130px"
                            }}
                            />
                        </Column>
                        <Column className="float-left align-top pl-3">
                            <Text className="m-0 text-[14px] leading-[2] font-medium">
                                {item.product.name}
                            </Text>
                            <Text className="m-0 text-[14px] leading-[2] text-[#747474] font-medium">
                                Size: {chosenSize?.label == 'custom' ? chosenSize?.customLabel : chosenSize?.label}
                            </Text>
                        </Column>
                    </Row>
                )
            })}

        </Section>
    );
}