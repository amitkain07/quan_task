export const initialFormData = {
    id: '',
    serviceName: '',
    tags: '',
    description: '',
    serviceTerms: '',

    priceType: 'FIXED',
    priceAmount: 0,
    taxRate: '0',
    billingType: 'RECURRING',
    frequency: 'MONTHLY',

    serviceLimits: {
        revisionLimit: 0,
        deliveryTime: '',
        supportPeriod: '',
    },

    pricing: {
        currency: 'USD',
        amount: '',
    }
};