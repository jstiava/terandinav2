import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'

export default function OpenGraphViewPage({
    initPageResult,
    params,
    searchParams,
    user,
}: AdminViewServerProps) {
    return (
        <DefaultTemplate
            i18n={initPageResult.req.i18n}
            locale={initPageResult.locale}
            params={params}
            payload={initPageResult.req.payload}
            permissions={initPageResult.permissions}
            searchParams={searchParams}
            user={user}
            visibleEntities={initPageResult.visibleEntities}
        >
            <Gutter>
                <h1>Open Graph Management</h1>
                {/* Your custom content */}
            </Gutter>
        </DefaultTemplate>
    )
}