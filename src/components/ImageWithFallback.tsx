import { useState } from "react";
import type { ImgHTMLAttributes, SyntheticEvent } from "react";

const FALLBACK_IMAGE = "/placeholder.svg";

type ImageWithFallbackProps = ImgHTMLAttributes<HTMLImageElement>;

const ImageWithFallback = ({
  src,
  onError,
  ...props
}: ImageWithFallbackProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const source = src && src !== failedSrc ? src : FALLBACK_IMAGE;

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event);
    if (source !== FALLBACK_IMAGE) setFailedSrc(src || "");
  };

  return <img {...props} src={source} onError={handleError} />;
};

export default ImageWithFallback;
