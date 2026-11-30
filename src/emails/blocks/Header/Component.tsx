import { PROD_WEBSITE_URI } from "@/emails/templates/VerificationEmail";
import { Section, Row, Column, Img, Heading, Text } from "@react-email/components";



export default function EmailHeaderBlock(props: {
    title: string,
    subtitle: string
}) {

    console.count('Header: component entered')

    return (
        <Section className="py-10 px-[74px] text-center align-center" >
            <Row>
                <Column align='center' className="w-[32px] align-middle">
                    <Img
                        src={`${PROD_WEBSITE_URI}/logos/Terandina_clear.png`}
                        alt=""
                        width={23}
                        className="block"
                    />
                </Column>
            </Row>
            <Heading className="text-[32px] leading-[1] font-bold font-canela text-center -tracking-[1px]">{props.title}</Heading>
            <Text className="m-0 text-[14px] leading-[2] text-[#747474] font-medium mt-6">{props.subtitle}</Text>
        </Section>
    );
}