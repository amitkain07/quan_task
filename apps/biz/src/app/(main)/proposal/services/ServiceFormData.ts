export const initialFormData = {
    id: '',
    serviceName: '',
    tags: [],
    description: {json: '', html: ''},
    serviceTerms: {json: '', html: ''},

    priceType: 'FIXED',
    priceChargeType: 'PER_DAY',
    taxRate: '0',
    taxCustomRate: '0',
    billingType: 'RECURRING',

    serviceLimits: {
        revisionLimit: 0,
        deliveryTime: '',
        supportPeriod: '',
    },

    pricing: {
        currency: 'AUD',
        amount: '',
    },

    pricingRange: {
        minAmount: '',
        maxAmount: '',
    }
};