"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function ClientPortalPage() {
    const searchParams = useSearchParams();

    useEffect(() => {
        const params = new URLSearchParams(searchParams.toString());
        const clientToken = params.get("token");
        console.log('clientToken', clientToken);
    }, []);

    return (
        <div>Client Portal / landing content for signed-in users</div>
    );
}