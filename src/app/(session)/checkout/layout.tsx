import React from 'react'
import configPromise from '@payload-config'
import { Footer } from '@/Footer/Component'
import TopLoadingBar from '@/components/LoadingBar'
import { Header } from '@/Header/Component'
import { Metadata } from 'next'
import GoogleAnalytics from '@/components/GoogleAnalytics/Component'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getPayload } from 'payload'
import { headers } from 'next/headers'
import ActiveCartDialog from '@/app/(session)/(frontend)/cart/ActiveCartDialog'



export default async function RootLayout({ children }: { children: React.ReactNode }) {

    const headerData = await getCachedGlobal('header', 1)();

    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({
        headers: await headers(),
    })

    return (
        <>
            <TopLoadingBar />
            {!user && (
                <GoogleAnalytics />
            )}
            <Header {...{
                data: headerData,
                user
            }} />
            {children}
        </>
    )
}


