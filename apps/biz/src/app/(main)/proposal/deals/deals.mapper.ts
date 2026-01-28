import { Deal, DealDetails } from "./Types";

export const mapDealToDetails = (deal: Deal): DealDetails => ({
    dealName: deal.dealName,
    contactName: deal.contactName,
    company: deal.company,
    status: deal.status,
    client: deal.client,
    owner: deal.owner,
    value: deal.value,
    projectedCloseDate: deal.projectedCloseDate,
    priority: deal.priority,
    email: deal.email,
    phone: deal.phone,
    proposal: deal.proposal,
});
