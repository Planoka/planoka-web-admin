import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Optimise une URL image Cloudinary (WebP/AVIF auto, qualité auto, largeur ciblée) */
export function getCloudinaryImageUrl(
  imageUrl?: string | null,
  width = 800,
  crop: "limit" | "fill" = "limit"
): string | undefined {
  if (!imageUrl) return undefined;
  if (imageUrl.includes("res.cloudinary.com") && imageUrl.includes("/image/upload/")) {
    if (/\/image\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(imageUrl)) return imageUrl;
    const transform =
      crop === "fill"
        ? `f_auto,q_auto:good,w_${width},h_${width},c_fill,g_auto`
        : `f_auto,q_auto:good,w_${width},c_limit`;
    return imageUrl.replace("/image/upload/", `/image/upload/${transform}/`);
  }
  return imageUrl;
}

/** Optimise une URL vidéo Cloudinary (MP4 H.264, qualité auto, max 720p) */
export function getCloudinaryVideoUrl(videoUrl?: string | null): string | undefined {
  if (!videoUrl) return undefined;
  if (videoUrl.includes("res.cloudinary.com") && videoUrl.includes("/video/upload/")) {
    return videoUrl
      .replace(
        "/video/upload/",
        videoUrl.includes("/video/upload/f_mp4")
          ? "/video/upload/"
          : "/video/upload/f_mp4,q_auto:good,vc_h264,w_720,c_limit/"
      )
      .replace(/\.(?:m3u8|mp4|mov|webm|mkv|avi|m4v)(\?.*)?$/i, ".mp4$1");
  }
  return videoUrl;
}

/** Extrait une miniature JPG légère de la 1ère frame d'une vidéo Cloudinary */
export function getCloudinaryVideoPoster(videoUrl?: string | null): string | undefined {
  if (!videoUrl) return undefined;
  if (videoUrl.includes("res.cloudinary.com") && videoUrl.includes("/video/upload/")) {
    return videoUrl
      .replace("/video/upload/", "/video/upload/so_0,f_jpg,q_auto:good,w_720,c_limit/")
      .replace(/\.(m3u8|mp4|mov|webm|mkv|avi|m4v)(\?.*)?$/i, ".jpg$2");
  }
  return undefined;
}
