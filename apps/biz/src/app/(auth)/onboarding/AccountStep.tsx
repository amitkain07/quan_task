import { Button, FileUpload, LabelInput, SearchableSelect, Spinner } from "../../../../../../libs/ui-components/src";

export default function AccountStep({
    onNext,
    verifiedEmail,
    countryOptions,
    onboardingFormData,
    onboardingErrors,
    handleInputChange,
    companyLogoFile,
    setCompanyLogoFile,
    accountDataLoading,
    companyLogoError,
    setCompanyLogoError
}: {
    onNext: () => void;
    verifiedEmail?: string | null;
    countryOptions: { value: string; label: string, flagCode: string }[];
    onboardingFormData: Record<string, any>;
    onboardingErrors: any
    handleInputChange: (field: string, value: any) => void;
    companyLogoFile: string | null;
    setCompanyLogoFile: (file: string | null) => void;
    accountDataLoading: boolean;
    companyLogoError: any
    setCompanyLogoError: any
}) {

    const handleLogoChange = async (file: File | null) => {
        try {
            // const formData = new FormData();
            if (file) {
                if (file?.size > 2 * 1024 * 1024) {
                    setCompanyLogoError({
                        showError: true,
                        message: "File size exceeds the maximum limit of 2 MB."
                    });
                    return
                }
                if (file?.type !== "image/png" && file?.type !== "image/jpeg" && file?.type !== "image/jpg") {
                    setCompanyLogoError({
                        showError: true,
                        message: "Please upload a PNG, JPEG, or JPG file."
                    });
                    return
                }
                setCompanyLogoFile(URL.createObjectURL(file));
                // formData.append("logo", file);
                // const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/onboarding/logo/upload`, {
                //     method: 'POST',
                //     body: formData,
                // });
    
                // if (res.ok) {
                //     const data = await res.json();
                //     setCompanyLogoFile(data.url);
                // }
            } else {
                setCompanyLogoFile(null);
            }

        } catch (error) {
            console.error("Error uploading logo:", error);
        }
    };

    const removeFileError = () => {
        setCompanyLogoError({
            showError: false,
            message: ""
        });
    }

    return (
        <div className="bg-white overflow-y-scroll h-[77vh] p-8 pt-4 flex flex-col items-center">
            <div className="flex items-center justify-center">
                <div className="rounded-full border border-[#E2E4E9] border-b-0 border-l-0 p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                    <div className="p-3 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
                        <img
                            src="/assets/login/info-icon.svg"
                            alt="information icon"
                            className="h-4"
                        />
                    </div>
                </div>
            </div>
            <div className="mt-3 flex flex-col gap-1 items-center">
                <h1 className="text-[18px]">Create Your Sole Business Account</h1>
                <span className="text-[#4A505D] text-[13px] font-[300]">Enter your details to register.</span>
            </div>

            <hr className="w-full border-t border-gray-200 my-6" />

            <div className="flex gap-3 w-full">
                <div className="flex flex-col w-full">
                    <LabelInput
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        value={onboardingFormData.firstName}
                        id="firstName"
                        placeholder="Enter your first name"
                        inputLabel="First Name"
                        inputClassName={`w-full ${onboardingErrors?.firstName?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                        fieldClassName=""
                        labelClassName=""
                    />
                    {onboardingErrors?.firstName?.showError && <span className="text-red-500 text-[12px]">{onboardingErrors.firstName.message}</span>}
                </div>
                <div className="flex flex-col w-full">
                    <LabelInput
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        value={onboardingFormData.lastName}
                        id="lastName"
                        placeholder="Enter your last name"
                        inputLabel="Last Name"
                        inputClassName={`w-full ${onboardingErrors?.lastName?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                        fieldClassName=""
                        labelClassName=""
                    />
                    {onboardingErrors?.lastName?.showError && <span className="text-red-500 text-[12px]">{onboardingErrors.lastName.message}</span>}
                </div>
            </div>
            <div className="flex w-full">
                <LabelInput
                    disabled
                    id="email"
                    value={verifiedEmail || ""}
                    placeholder="example@domain.com"
                    inputLabel="Email Address"
                    inputClassName="w-full"
                    fieldClassName="mt-4"
                    labelClassName=""
                />
            </div>
            <div className="flex w-full mt-4">
                <div className="flex flex-col w-full">
                    <label className="text-sm font-medium mb-2">Select an option</label>
                    <SearchableSelect
                        options={countryOptions}
                        value={onboardingFormData.country}
                        onValueChange={(value) => handleInputChange('country', value)}
                        placeholder="Select your country"
                        selectClassName={`w-full ${onboardingErrors?.country?.showError ? 'border-[#F44336]' : 'border-[#E2E4E9]'}`}
                        emptyOptionsMessage="No countries found."
                    />
                    {onboardingErrors?.country?.showError && <span className="text-red-500 text-[12px]">{onboardingErrors.country.message}</span>}
                </div>
            </div>
            <div className="flex w-full mt-4">
                <LabelInput
                    onChange={(e) => handleInputChange('organization_name', e.target.value)}
                    value={onboardingFormData.organization_name}
                    id="organization_name"
                    placeholder="Your Company Name"
                    inputLabel="Company Name"
                    isOptional={true}
                    inputClassName="w-full"
                    fieldClassName=""
                    labelClassName=""
                />
            </div>
            <div className="flex w-full mt-4">
                <FileUpload
                    logoUrl={companyLogoFile}
                    onFileChange={handleLogoChange}
                    className="w-full"
                    fileError={companyLogoError}
                    removeFileError={removeFileError}
                />
            </div>
            <Button
                disabled={accountDataLoading}
                onClick={onNext}
                className="w-full flex items-center justify-center gap-3 bg-[#5E3EF4] hover:bg-[#5E3EF4] text-white py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D] mt-8 disabled:cursor-not-allowed"
            >
                {accountDataLoading && <Spinner />}
                Continue
            </Button>
        </div>
    );
}