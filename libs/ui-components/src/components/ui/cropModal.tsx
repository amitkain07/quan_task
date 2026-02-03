"use client";

import { useState, useRef } from "react";
import ReactCrop, { Crop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Button } from "../ui/button";

export default function CropModal({ image, onClose, onCropComplete }: any) {
  const [crop, setCrop] = useState<any>({
    unit: "%",
    width: 100,
    height: 100,
    aspect: undefined,
  });

  const [completedCrop, setCompletedCrop] = useState<Crop | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  function getFullCrop(): Crop {
    return {
      unit: "px",
      x: 0,
      y: 0,
      width: 472,
      height: 411,
    };
  }


  const onImageLoaded = (img: HTMLImageElement) => {
    imgRef.current = img;

    const fullCrop = getFullCrop();
    setCrop(fullCrop);
    setCompletedCrop(fullCrop);
  };

const getCroppedImage = async () => {
  if (!completedCrop || !imgRef.current) return;

  const img = imgRef.current;
  const canvas = document.createElement("canvas");
  const ctx: any = canvas.getContext("2d");

  const scaleX = img.naturalWidth / img.width;
  const scaleY = img.naturalHeight / img.height;

  canvas.width = completedCrop.width;
  canvas.height = completedCrop.height;

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.drawImage(
    img,
    completedCrop.x * scaleX,
    completedCrop.y * scaleY,
    completedCrop.width * scaleX,
    completedCrop.height * scaleY,
    0,
    0,
    completedCrop.width,
    completedCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob: any) => {
      if (!blob) return;
      blob.name = "cropped.jpg";
      onCropComplete(blob);
      resolve(blob);
    }, "image/jpeg", 1);
  });
};


  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-white p-4 rounded-xl w-[500px] h-[500px] flex flex-col gap-4">

        <div className="flex justify-center overflow-hidden items-center h-full">
          <ReactCrop
            className="h-full w-full flex justify-center items-center"
            crop={crop}
            onChange={(newCrop) => setCrop(newCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={undefined}
          >
            <img className="object-contain" src={image} onLoad={(e) => onImageLoaded(e.currentTarget)} />
          </ReactCrop>
        </div>

        <div className="flex justify-end gap-2 mt-2">
          <Button variant="outline" className="hover:border-[#3f3fd1] hover:text-[#3f3fd1] hover:scale-[1.02] active:scale-[0.98]" onClick={onClose}>Cancel</Button>
          <Button variant="primary" className="rounded-[10px]" onClick={getCroppedImage}>Crop</Button>
        </div>
      </div>
    </div>
  );
}
