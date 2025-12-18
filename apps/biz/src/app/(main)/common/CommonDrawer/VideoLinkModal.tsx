"use client";

import { useMemo } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    Button,
    Input
} from "@spmfrontend/ui-components";
import { Play } from "lucide-react";

export default function VideoLinkModal({
    open,
    onClose,
    videoUrl,
    setVideoUrl,
    handleAddVideoContent
}: {
    open: boolean;
    onClose: () => void;
    videoUrl: any;
    setVideoUrl: any;
    handleAddVideoContent: any;
}) {

    // Convert pasted URL to embeddable URL
    const embedUrl = useMemo(() => {
        if (!videoUrl) return null;

        // YouTube
        if (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
            let videoId = "";
            if (videoUrl.includes("v=")) {
                videoId = videoUrl.split("v=")[1]?.split("&")[0];
            } else if (videoUrl.includes("youtu.be/")) {
                videoId = videoUrl.split("youtu.be/")[1]?.split("?")[0];
            } else if (videoUrl.includes("/shorts/")) {
                videoId = videoUrl.split("/shorts/")[1]?.split("?")[0];
            }
            return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
        }

        // Vimeo
        if (videoUrl.includes("vimeo.com")) {
            const id = videoUrl.split("vimeo.com/")[1];
            return id ? `https://player.vimeo.com/video/${id}` : null;
        }

        // Loom
        if (videoUrl.includes("loom.com")) {
            const id = videoUrl.split("/share/")[1];
            return id ? `https://www.loom.com/embed/${id}` : null;
        }

        return null;
    }, [videoUrl]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[720px] p-0">
                {/* Header */}
                <DialogHeader className="px-6 py-4 border-b border-[#E2E4E9]">
                    <DialogTitle className="text-[16px] font-medium">
                        Add introduction video
                    </DialogTitle>
                </DialogHeader>

                {/* Body */}
                <div className="p-6 space-y-4">
                    {/* Input */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Video URL</label>
                        <p className="text-xs text-muted-foreground">
                            Paste a link from Loom, YouTube or Vimeo. Video is shown on the
                            Introduction page.
                        </p>

                        <Input
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            placeholder="eg., https://youtu.be/dQw4w9WgXcQ"
                            className="w-full"
                        />
                    </div>

                    {/* Preview Area */}
                    {!embedUrl && (
                        <div className="h-[320px] bg-muted rounded-lg flex items-center justify-center">
                            <div className="h-12 w-12 rounded-full bg-background flex items-center justify-center shadow">
                                <Play className="text-muted-foreground" />
                            </div>
                        </div>
                    )}

                    {embedUrl && (
                        <div className="relative w-full h-[320px] rounded-lg overflow-hidden">
                            <iframe
                                src={embedUrl}
                                className="w-full h-full"
                                allow="autoplay; fullscreen"
                                allowFullScreen
                            />
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 flex justify-end gap-2">
                    <Button variant="secondaryoutline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        disabled={!embedUrl}
                        onClick={handleAddVideoContent}
                    >
                        Add Video
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}