"use client";

import { useEffect, useRef } from "react";

interface UsePageLeaveOptions {
    hasUnsavedChanges?: boolean;
    onExit?: (reason: "pagehide" | "hidden") => void;
}

export function usePageLeave({
    hasUnsavedChanges = false,
    onExit,
}: UsePageLeaveOptions) {
    const unsavedRef = useRef(hasUnsavedChanges);
    const onExitRef = useRef(onExit);
    const firedRef = useRef(false);

    unsavedRef.current = hasUnsavedChanges;
    onExitRef.current = onExit;

    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (!unsavedRef.current) return;
            event.preventDefault();
            // Required by some browsers to trigger the native confirmation dialog
            event.returnValue = "";
        };

        const notifyOnce = (reason: "pagehide" | "hidden") => {
            if (firedRef.current) return;
            firedRef.current = true;
            onExitRef.current?.(reason);
        };

        const handlePageHide = () => {
            notifyOnce("pagehide");
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") {
                notifyOnce("hidden");
            } else if (document.visibilityState === "visible") {
                // Reset if the tab becomes visible again (e.g., restored from bfcache)
                firedRef.current = false;
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        window.addEventListener("pagehide", handlePageHide);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            window.removeEventListener("pagehide", handlePageHide);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, []);
}