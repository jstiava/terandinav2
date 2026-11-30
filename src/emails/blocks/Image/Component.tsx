import { PROD_WEBSITE_URI } from '@/emails/templates/VerificationEmail';
import { EmailImageBlock as EmailImageBlockProps, Media } from '@/payload-types'
import { Img } from '@react-email/components';

export default function EmailImageBlock(props: EmailImageBlockProps) {

    const { media, props: elementProps } = props;

    console.count('Image: component entered')


    return (
        // @ts-ignore
        // eslint-disable-next-line @next/next/no-img-element
        <Img
            {...{
                id: "",
                alt: "",
                src: `${PROD_WEBSITE_URI}${( media as Media).url}`,
                className: 'aspect-square',
                style: {
                    display: 'block',
                    width: "100%",
                    height: "h-fit",
                    outline: 'none',
                    border: 'none',
                    textDecoration: 'none',
                },
            }}
        />
    )
}
