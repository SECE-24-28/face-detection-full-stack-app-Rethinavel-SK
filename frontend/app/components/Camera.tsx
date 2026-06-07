"use client";
import { useRef, useEffect, useCallback } from "react";
import Webcam from "react-webcam";

interface Props {
  onCapture: (imageSrc: string) => void;
  mirrored?: boolean;
}

export default function Camera({ onCapture, mirrored = true }: Props) {
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    const src = webcamRef.current?.getScreenshot();
    if (src) onCapture(src);
  }, [onCapture]);

  useEffect(() => {
    const interval = setInterval(capture, 1500);
    return () => clearInterval(interval);
  }, [capture]);

  return (
    <Webcam
      ref={webcamRef}
      mirrored={mirrored}
      screenshotFormat="image/jpeg"
      className="rounded-xl w-full max-w-lg border-2 border-gray-700"
      videoConstraints={{ facingMode: "user" }}
    />
  );
}
