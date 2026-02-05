import { Image, Video } from "lucide-react";
import { initialIntroEditorValue } from "../../common/DefaultEditorValues";

export const IntroStep = ({
    proposalDetails,
    appliedColor,
    getEmbedUrl,
    handleThumbnailType,
    thumbnailType
}: {
    proposalDetails: any;
    appliedColor: string;
    getEmbedUrl: (videoUrl: any) => any;
    handleThumbnailType: (type: string) => void;
    thumbnailType: string;
}) => {

    return (
        <div className="p-4 h-[29rem] overflow-y-scroll">
            {proposalDetails?.content_video_data?.url && proposalDetails?.content_image_data?.url &&
                <div className="flex justify-end items-center mb-2 rounded-[10px]">
                    <span
                        onClick={() => handleThumbnailType('image')}
                        className={`border px-3 py-2 cursor-pointer rounded-l-[10px] hover:bg-[#ebedf0]`}
                        style={{
                            backgroundColor: thumbnailType == 'image' ? appliedColor : '',
                            borderColor: thumbnailType == 'image' ? appliedColor : '#E2E4E9'
                        }}
                    >
                        <Image size={16} className={`${thumbnailType == 'image' ? 'text-white' : ''}`} />
                    </span>
                    <span
                        onClick={() => handleThumbnailType('video')}
                        className="border py-2 px-3 cursor-pointer rounded-r-[10px] hover:bg-[#ebedf0]"
                        style={{
                            backgroundColor: thumbnailType == 'video' ? appliedColor : '',
                            borderColor: thumbnailType == 'video' ? appliedColor : '#E2E4E9'
                        }}
                    >
                        <Video size={16} className={`${thumbnailType == 'video' ? 'text-white' : ''}`} />
                    </span>
                </div>
            }
            {proposalDetails?.content_video_data?.url && thumbnailType == 'video' && 
                <div className="h-[15rem] mb-3">
                    <iframe
                        src={getEmbedUrl(proposalDetails?.content_video_data?.url)}
                        className="w-full h-full"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                    />
                </div>
            }
            {proposalDetails?.content_image_data?.url && thumbnailType == 'image' &&
                <div className="h-[15rem] mb-3">
                    <img
                        src={proposalDetails?.content_image_data?.url}
                        alt="Image"
                        className="w-full h-full object-cover"
                    />
                </div>
            }
            <span dangerouslySetInnerHTML={{__html: proposalDetails?.introduction_html_content ? proposalDetails?.introduction_html_content : initialIntroEditorValue?.html}}></span>
        </div>
    )
}