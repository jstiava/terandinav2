'use server'
import { use, useEffect } from "react";
import CheckoutProcessAccordion from "./CheckoutProcessAccordion";
import CheckoutSummaryAside from "./CheckoutSummaryAside";
import BeforeUnloadWarning from "@/app/(session)/checkout/BeforeUnloadWarning";


export default async function CheckoutPage() {

  return (
    <div className="relative  flex min-h-screen w-full h-fit flex-col items-center">

      <BeforeUnloadWarning hasUnsavedChanges={true} />

      {/* Checkout */}
      <main className="flex w-full h-fit">

        <div className="flex flex-1 min-w-0 h-full p-0 justify-center md:justify-end">
          <CheckoutProcessAccordion />
        </div>

        <div className="sticky hidden md:flex top-0 w-[45%] h-screen ">
          <aside className="flex w-full bg-muted p-8 h-full min-w-0">

            <CheckoutSummaryAside />
          </aside>
        </div>

      </main>
    </div>
  )
}
