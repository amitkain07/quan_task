'use client';

import { Button, Label, SearchableSelect } from "@spmfrontend/ui-components";
import Editor from "../common/LexicalEditor";
import { FileText, Image, Plus, Repeat, Save, SquarePlay, Trash2 } from "lucide-react";
import { useEffect } from "react";

export default function IntroductionStep({
    introData,
    introTempListOptions,
    introDataError,
    handleIntroDataChange,
    businessUserOptions,
    handleTemplateDrawer,
    handleChangeEditor,
    introEditorValue,
    handleAddContent,
    handleReplaceContent,
    handleRemoveContent,
    handleIntroTemplateSelect,
    loadedRef
}: {
    introData: any;
    introTempListOptions: any;
    introDataError: any;
    handleIntroDataChange: any;
    businessUserOptions: any;
    handleTemplateDrawer: any;
    handleChangeEditor: any;
    introEditorValue: any;
    handleAddContent: any;
    handleReplaceContent: any;
    handleRemoveContent: any;
    handleIntroTemplateSelect: any;
    loadedRef: any;
}) {

    useEffect(() => {
        if (loadedRef) {
            loadedRef.current = false;
        }
    }, []);

    return (
        <div className="bg-[#F2F3F9] max-w-[85rem] mx-auto h-[78vh] m-3 rounded-[24px] p-4">
            <div className="bg-white h-full overflow-auto rounded-[20px] p-6">
                <div className="border-b border-[#E2E4E9] flex flex-col gap-1 pb-5">
                    <h1 className="font-[500] text-[15px]">Introduction</h1>
                    <span className="text-[#525866] font-[350] text-[13px]">Give your client a clear and friendly introduction to your proposal.</span>
                </div>

                <div className="mt-4 flex flex-col gap-1">
                    <Label className="text-[13px]">Display message from</Label>
                    <SearchableSelect
                        options={businessUserOptions}
                        value={introData?.message_from}
                        onValueChange={(value) => handleIntroDataChange('message_from', value)}
                        placeholder="Select email address"
                        selectClassName={`w-full ${introDataError?.message_from?.error ? 'border border-red-500' : ''}`}
                        showAsDropdown={true}
                    />
                    {introDataError?.message_from?.error && <span className="text-red-500 text-[12px]">{introDataError?.message_from?.message}</span>}
                </div>

                <div className="mt-4 flex flex-col gap-1">
                    <Label className="text-[13px]">Template</Label>
                    <SearchableSelect
                        options={introTempListOptions}
                        value={introData?.template_id}
                        onValueChange={(value) => handleIntroTemplateSelect(value)}
                        placeholder="Select template"
                        selectClassName={`w-full`}
                        showAsDropdown={true}
                    />
                </div>

                <div className="border border-[#E2E4E9] mt-4 rounded-[10px] h-[350px]">
                    <Editor
                        placeholder="Start typing..."
                        onChange={handleChangeEditor}
                        initialValue={introEditorValue}
                        loadedRef={loadedRef}
                    />
                </div>

                <div className="mt-3">
                    <Button
                        variant="primary"
                        className="flex items-center gap-2"
                        onClick={handleTemplateDrawer}
                    >
                        <Save size={14} />
                        Save As Template
                    </Button>
                </div>

                <div className="mt-8 flex flex-col gap-1">
                    <Label className="text-[13px]">More content</Label>
                    <span className="text-[12px] text-[#525866] font-[350]">Include an intro video, image or attach your marketing brochure.</span>
                </div>

                <div className="mt-3">
                    <div className="flex items-center justify-between border border-[#E2E4E9] rounded-[12px] px-4 py-3">
                        <div className="flex gap-2 items-center">
                            <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                <Image color="#4D4DFF" size={18} />
                            </div>
                            <div className="flex flex-col gap-1 justify-center">
                                <Label className="text-[12px]">Image</Label>
                                <span className="text-[12px] text-[#525866] font-[350]">{introData?.content_image_data?.url == null ? `Upload a JPG,JPEG or PNG image, max file size 5MB.` : introData?.content_image_data?.name}</span>
                            </div>
                        </div>
                        {introData?.content_image_data?.url == null ?
                            <Button
                                size="sm"
                                variant="secondaryoutline"
                                className="flex items-center gap-2"
                                onClick={() => handleAddContent('image')}
                            >
                                <Plus size={14} />
                                Add
                            </Button>
                        :
                            <div className="flex items-center gap-2">
                                <div onClick={() => handleReplaceContent('image')} className="cursor-pointer border border-transparent bg-[#F6F8FA] rounded-[8px] p-2 hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#E2E4E9] hover:scale-[1.02] duration-200">
                                    <Repeat size={14} />
                                </div>
                                <div onClick={() => handleRemoveContent('image')} className="cursor-pointer border border-transparent bg-[#F6F8FA] rounded-[8px] p-2 hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#E2E4E9] hover:scale-[1.02] duration-200">
                                    <Trash2 size={14} />
                                </div>
                            </div>
                        }
                    </div>
                    <div className="flex items-center justify-between border border-[#E2E4E9] rounded-[12px] px-4 py-3 mt-3">
                        <div className="flex gap-2 items-center">
                            <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                <SquarePlay color="#4D4DFF" size={18} />
                            </div>
                            <div className="flex flex-col gap-1 justify-center">
                                <Label className="text-[12px]">Video</Label>
                                <span className="text-[12px] text-[#525866] font-[350]">{introData?.content_video_data?.url == null ? 'Add a Loom, YouTube or Vimeo video.' : introData?.content_video_data?.name}</span>
                            </div>
                        </div>
                        {introData?.content_video_data?.url == null ?
                            <Button
                                size="sm"
                                variant="secondaryoutline"
                                className="flex items-center gap-2"
                                onClick={() => handleAddContent('video')}
                            >
                                <Plus size={14} />
                                Add
                            </Button>
                        :
                        <div className="flex items-center gap-2">
                            <div onClick={() => handleReplaceContent('video')} className="cursor-pointer border border-transparent bg-[#F6F8FA] rounded-[8px] p-2 hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#E2E4E9] hover:scale-[1.02] duration-200">
                                <Repeat size={14} />
                            </div>
                            <div onClick={() => handleRemoveContent('video')} className="cursor-pointer border border-transparent bg-[#F6F8FA] rounded-[8px] p-2 hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#E2E4E9] hover:scale-[1.02] duration-200">
                                <Trash2 size={14} />
                            </div>
                        </div>
                        }
                    </div>
                    <div className="flex items-center justify-between border border-[#E2E4E9] rounded-[12px] px-4 py-3 mt-3">
                        <div className="flex gap-2 items-center">
                            <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                <FileText color="#4D4DFF" size={16} />
                            </div>
                            <div className="flex flex-col gap-1 justify-center">
                                <Label className="text-[12px]">Brochure</Label>
                                <span className="text-[12px] text-[#525866] font-[350]">{introData?.content_pdf_data?.url == null ? 'Attach a PDF, max file size 15MB.' : introData?.content_pdf_data?.name}</span>
                            </div>
                        </div>
                        {introData?.content_pdf_data?.url == null ?
                            <Button
                                size="sm"
                                variant="secondaryoutline"
                                className="flex items-center gap-2"
                                onClick={() => handleAddContent('brochure')}
                            >
                                <Plus size={14} />
                                Add
                            </Button>
                            :
                            <div className="flex items-center gap-2">
                                <div onClick={() => handleReplaceContent('brochure')} className="cursor-pointer border border-transparent bg-[#F6F8FA] rounded-[8px] p-2 hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#E2E4E9] hover:scale-[1.02] duration-200">
                                    <Repeat size={14} />
                                </div>
                                <div onClick={() => handleRemoveContent('brochure')} className="cursor-pointer border border-transparent bg-[#F6F8FA] rounded-[8px] p-2 hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#E2E4E9] hover:scale-[1.02] duration-200">
                                    <Trash2 size={14} />
                                </div>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}