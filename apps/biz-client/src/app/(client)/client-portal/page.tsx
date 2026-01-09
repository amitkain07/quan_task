import { Suspense } from "react";
import ClientPortalContent from "./ClientPortalContent";

export default function ClientPortalPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gray-50 py-12 px-4">Loading client portal...</div>}>
            <ClientPortalContent />
        </Suspense>
    );
}