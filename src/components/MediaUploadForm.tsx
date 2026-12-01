"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadButton } from "./UploadButton";
import { Info } from "./Info";
/** Upload a picture or video from your computer into the library. */
export function MediaUploadForm() {
  const [alt, setAlt] = useState("");
  const router = useRouter();
  return (
    <div className="f">
      <label><span>Short description (2-300 characters) <Info text="Type this first. It describes the picture or video for blind visitors and Google, for example: Craftsman carving a wooden door in Kumta." /></span><input value={alt} onChange={(e) => setAlt(e.target.value)} minLength={2} maxLength={300} placeholder="What is in this picture or video?" /></label>
      <UploadButton describe={() => alt} onDone={() => { setAlt(""); router.refresh(); }} label="Choose a picture or video to upload" />
    </div>
  );
}
