import { Check, CreditCard, Pencil } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "../../../../../../../libs/ui-components/src/components/ui/radioButton";
import { LabelInput } from "../../../../../../../libs/ui-components/src/components/ui/labelInput";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../../../../../../libs/ui-components/src";

export default function PlanPurchase({
    handleChangePlan,
    onboardingFormData,
    billingData,
    billingDataError,
    handleBillingDataInput,
    selectedPlan,
    isYearlyPlan,
    paymentMethod,
    setPaymentMethod,
    handleCardInput,
    cardData,
    cardDataError,
    showConfirmPayModal,
    setShowConfirmPayModal,
    handlePayment,
    handleRedirect,
    showInviteMember
}: {
    handleChangePlan: any
    onboardingFormData: any
    billingData: any
    billingDataError: any
    handleBillingDataInput: any
    selectedPlan: any
    isYearlyPlan: boolean
    paymentMethod: string
    setPaymentMethod: any
    handleCardInput: any
    cardData: any
    cardDataError: any
    showConfirmPayModal: boolean
    setShowConfirmPayModal: any
    handlePayment: any
    handleRedirect: any
    showInviteMember: any
}) {

    return (
        <>
            <Dialog open={showConfirmPayModal} onOpenChange={setShowConfirmPayModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col items-center">
                        <div className="bg-[#EFFAF6] rounded-[10px] p-[8px] mb-4">
                            <span className="rounded-[50%] bg-[#38C793]">
                                <Check className="bg-[#38C793] text-[#fff] rounded-[50%] p-[2px]" size={14} />
                            </span>
                        </div>
                        <span className="text-[#0A0D14] font-[500]">Payment Successful!</span>
                        <span className="text-[12px] text-[#525866]">Your payment has been processed successfully.</span>
                    </div>
                    <DialogDescription>
                    </DialogDescription>
                    <DialogFooter>
                        <DialogTrigger asChild>
                            <Button className="flex w-full bg-white text-black border border-[#E2E4E9] rounded-[8px] hover:bg-white" onClick={() => handleRedirect()}>Go to dashboard</Button>
                        </DialogTrigger>
                        <DialogTrigger asChild>
                            <Button className="flex w-full bg-[#4646E6] hover:bg-[#4646E6] rounded-[8px]" onClick={() => showInviteMember()}>Invite team members</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="bg-white p-6 flex flex-col items-center">
                <div className="flex items-center justify-center">
                    <div className="rounded-full border border-b-0 border-l-0 border-[#E2E4E9] p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                        <div className="p-2 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
                            <img
                                src="/assets/login/cards.svg"
                                alt="Industry icon"
                                className="h-4"
                            />
                        </div>
                    </div>
                </div>
                <div className="mt-3 flex flex-col gap-1 items-center">
                    <h1 className="text-[22px]">Enter Your Billing Details</h1>
                    <span className="text-[#4A505D] text-[14px] font-[300]">Enter your payment information to activate your plan and complete your account setup.</span>
                </div>

                <hr className="w-[50%] border-t border-gray-200 my-6" />

                <div className="w-full flex gap-4">
                    <div className="w-[50%]">
                        <div className="flex flex-col border border-[#EAEEF1] rounded-[20px] p-[16px]">
                            <div className="flex justify-between">
                                <span className="text-[16px] font-[550]">Plan Summary</span>
                                <span onClick={() => handleChangePlan()} className="flex gap-1 items-center text-[#4646E6] cursor-pointer">Change Plan <Pencil size={14} /></span>
                            </div>
                            <div className="flex justify-between mt-3">
                                <span className="text-[14px] text-[#525866] font-[300]">Plan Selected</span>
                                <span>{selectedPlan?.name}</span>
                            </div>
                            <div className="flex justify-between mt-2">
                                <span className="text-[14px] text-[#525866] font-[300]">Billing cycle</span>
                                <span>{isYearlyPlan ? "Yearly" : "Monthly"}</span>
                            </div>
                            <div className="flex justify-between mt-2">
                                <span className="text-[14px] text-[#525866] font-[300]">Price</span>
                                <span>USD {selectedPlan?.price} / {isYearlyPlan ? "year" : "month"}</span>
                            </div>

                            <div className="flex items-center gap-2 mt-3">
                                <hr className="w-full border-t border-gray-200" />
                                <span className="uppercase text-[#868C98] text-[11px]">Includes</span>
                                <hr className="w-full border-t border-gray-200" />
                            </div>

                            <div>
                                {selectedPlan?.key_features?.map((feature: any, index: number) => (
                                    <div key={index} className="flex items-center gap-2 leading-[2]">
                                        <Check color="#2D9F75" size={14} />
                                        <span className="text-[#0A0D14] text-[12px]">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col border border-[#EAEEF1] rounded-[20px] p-[16px] mt-4">
                            <span className="font-[550] text-[16px]">Billing Information</span>

                            <div className="flex items-center gap-2 mt-3">
                                <hr className="w-full border-t border-gray-200" />
                                <span className="uppercase text-[#868C98] text-[11px]">Contact</span>
                                <hr className="w-full border-t border-gray-200" />
                            </div>

                            <div>
                                <LabelInput
                                    disabled
                                    value={`${onboardingFormData?.firstName} ${onboardingFormData?.lastName}`}
                                    id="billingName"
                                    placeholder="Enter your name"
                                    inputLabel="Billing Name"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    disabled
                                    value={onboardingFormData?.organization_name}
                                    id="comName"
                                    placeholder="Enter Company Name"
                                    inputLabel="Company Name"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    onChange={(e) => handleBillingDataInput(e.target.value, "taxNumber")}
                                    value={billingData?.taxNumber}
                                    id="taxNumber"
                                    placeholder="Enter your tax number"
                                    inputLabel="Tex Number (Optional)"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="flex items-center gap-2 mt-3">
                                <hr className="w-full border-t border-gray-200" />
                                <span className="uppercase text-[#868C98] text-[11px]">Address</span>
                                <hr className="w-full border-t border-gray-200" />
                            </div>

                            <div className="mt-3 flex flex-col">
                                <LabelInput
                                    onChange={(e) => handleBillingDataInput(e.target.value, "address")}
                                    value={billingData?.address}
                                    id="address"
                                    placeholder="Enter your address"
                                    inputLabel="Address"
                                    inputClassName={`w-full ${billingDataError?.address?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                    fieldClassName=""
                                    labelClassName=""
                                />
                                {billingDataError?.address?.showError && <span className="text-red-500 text-[12px]">{billingDataError?.address?.message}</span>}
                            </div>

                            <div className="mt-3 flex flex-col">
                                <LabelInput
                                    onChange={(e) => handleBillingDataInput(e.target.value, "city")}
                                    value={billingData?.city}
                                    id="city"
                                    placeholder="Enter your city"
                                    inputLabel="City"
                                    inputClassName={`w-full ${billingDataError?.city?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                    fieldClassName=""
                                    labelClassName=""
                                />
                                {billingDataError?.city?.showError && <span className="text-red-500 text-[12px]">{billingDataError?.city?.message}</span>}
                            </div>

                            <div className="mt-3 flex flex-col">
                                <LabelInput
                                    onChange={(e) => handleBillingDataInput(e.target.value, "state")}
                                    value={billingData?.state}
                                    id="state"
                                    placeholder="Enter your state/province"
                                    inputLabel="State/Province"
                                    inputClassName={`w-full ${billingDataError?.state?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                    fieldClassName=""
                                    labelClassName=""
                                />
                                {billingDataError?.state?.showError && <span className="text-red-500 text-[12px]">{billingDataError?.state?.message}</span>}
                            </div>

                            <div className="mt-3 flex flex-col">
                                <LabelInput
                                    onChange={(e) => handleBillingDataInput(e.target.value, "postcode")}
                                    value={billingData?.postcode}
                                    id="postcode"
                                    placeholder="Enter your postal code"
                                    inputLabel="Postal Code"
                                    inputClassName={`w-full ${billingDataError?.postcode?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                    fieldClassName=""
                                    labelClassName=""
                                />
                                {billingDataError?.postcode?.showError && <span className="text-red-500 text-[12px]">{billingDataError?.postcode?.message}</span>}
                            </div>
                        </div>
                    </div>
                    <div className="w-[50%]">
                        <div className="border border-[#EAEEF1] rounded-[20px] p-[16px]">
                            <span>Payment Method Input</span>

                            <div className="mt-3">
                                <RadioGroup defaultValue="credit-card" value={paymentMethod}>
                                    <div onClick={() => setPaymentMethod("credit-card")} className="flex items-center justify-between rounded-[12px] border border-[#E2E4E9] p-[8px] cursor-pointer">
                                        <label className="flex gap-2 items-center" htmlFor="credit-card">
                                            <div className="border border-[#E2E4E9] rounded-full p-[8px]">
                                                <img src="assets/login/creditcard.svg" alt="credit-card" />
                                            </div>
                                            Credit Card
                                        </label>
                                        <RadioGroupItem value="credit-card" id="credit-card" />
                                    </div>
                                    <div onClick={() => setPaymentMethod("paypal")} className="flex items-center justify-between rounded-[12px] border border-[#E2E4E9] p-[8px] cursor-pointer">
                                        <label className="flex gap-2 items-center" htmlFor="paypal">
                                            <div className="border border-[#E2E4E9] rounded-full p-[8px]">
                                                <img src="assets/login/paypal.svg" alt="paypal" />
                                            </div>
                                            PayPal
                                        </label>
                                        <RadioGroupItem value="paypal" id="paypal" />
                                    </div>
                                    <div onClick={() => setPaymentMethod("stripe")} className="flex items-center justify-between rounded-[12px] border border-[#E2E4E9] p-[8px] cursor-pointer">
                                        <label className="flex gap-2 items-center" htmlFor="stripe">
                                            <div className="border border-[#E2E4E9] rounded-full p-[8px]">
                                                <img src="assets/login/stripe.svg" alt="stripe" />
                                            </div>
                                            Stripe
                                        </label>
                                        <RadioGroupItem value="stripe" id="stripe" />
                                    </div>
                                </RadioGroup>
                            </div>
                            
                            {paymentMethod === "credit-card" && <>
                                <div className="w-full mt-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Card Number
                                    </label>
                                    <div className="relative">
                                        <CreditCard color="#868C98" className="absolute top-1/2 left-3 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            placeholder="0000 0000 0000 0000"
                                            maxLength={19}
                                            className={`w-full rounded-[10px] border ps-[3rem] pe-4 py-2 pr-12 text-gray-900 placeholder-gray-400 focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7] disabled:bg-[#F6F8FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${cardDataError?.cardNumber?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                            value={cardData?.cardNumber || ''}
                                            onChange={(e) => handleCardInput(e?.target.value, 'cardNumber')}
                                        />
                                        <img src="assets/login/ccPlaceholder.svg" alt="credit-card" className="absolute top-1/2 right-3 -translate-y-1/2" />
                                    </div>
                                    {cardDataError?.cardNumber?.showError && <span className="text-red-500 text-[12px]">{cardDataError?.cardNumber?.message}</span>}
                                </div>

                                <div className="flex gap-4 w-full mt-3">
                                    {/* Expiration Date */}
                                    <div className="flex flex-col w-[50%]">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
                                        <input
                                            type="text"
                                            placeholder="MM/YY"
                                            maxLength={5}
                                            value={cardData?.expiry || ''}
                                            onChange={(e) => handleCardInput(e?.target.value, 'expiry')}
                                            className={`w-full border px-4 py-2 pr-12 text-gray-900 placeholder-gray-400 rounded-[10px] focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7] disabled:bg-[#F6F8FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${cardDataError?.expiry?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                        />
                                        {cardDataError?.expiry?.showError && <span className="text-red-500 text-[12px]">{cardDataError?.expiry?.message}</span>}
                                    </div>

                                    {/* CVV */}
                                    <div className="flex flex-col w-[50%]">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                                        <input
                                            type="text"
                                            placeholder="123"
                                            maxLength={3}
                                            value={cardData?.cvv || ''}
                                            onChange={(e) => handleCardInput(e?.target.value, 'cvv')}
                                            className={`w-full border px-4 py-2 pr-12 text-gray-900 placeholder-gray-400 rounded-[10px] focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7] disabled:bg-[#F6F8FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${cardDataError?.cvv?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                        />
                                        {cardDataError?.cvv?.showError && <span className="text-red-500 text-[12px]">{cardDataError?.cvv?.message}</span>}
                                    </div>

                                </div>

                                <div className="mt-3">
                                    <LabelInput
                                        onChange={(e) => handleCardInput(e.target.value, 'nameOnCard')}
                                        value={cardData?.nameOnCard || ''}
                                        id="nameoncard"
                                        placeholder="Enter name on card"
                                        inputLabel="Name on Card"
                                        inputClassName={`w-full ${cardDataError?.nameOnCard?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                                        fieldClassName=""
                                        labelClassName=""
                                    />
                                    {cardDataError?.nameOnCard?.showError && <span className="text-red-500 text-[12px]">{cardDataError?.nameOnCard?.message}</span>}
                                </div>
                            </>}
                        </div>

                        <div className="bg-[#172764] text-white rounded-[16px] p-[16px] flex flex-col gap-2 mt-4">
                            <span className="font-[500] mb-3">Order Summary</span>
                            <div className="flex justify-between">
                                <span className="text-[12px] font-[300]">Subtotal</span>
                                <span className="text-[12px]">USD {selectedPlan?.price}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[12px] font-[300]">Tax</span>
                                <span className="text-[12px]">USD {selectedPlan?.taxprice || 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[12px] font-[300]">Total Due</span>
                                <span className="text-[12px]">USD {JSON.parse(selectedPlan?.price || 0) + JSON.parse(selectedPlan?.taxprice || 0)}</span>
                            </div>
                        </div>

                        <Button
                            className="mt-4 bg-[#4646E6] w-full rounded-[10px] hover:bg-[#4646E6]"
                            onClick={() => handlePayment()}
                        >
                            Confirm & Pay
                        </Button>
                    </div>
                </div>
            </div>
        </>
    )
}