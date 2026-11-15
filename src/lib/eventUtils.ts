import { API_BASE } from "@/api/axios";

export const getEventDateLabel = (
  date?: string | null,
  endDate?: string | null
): string => {
  const startDate = date?.trim() || "";
  const finalDate = endDate?.trim() || "";

  if (!startDate) return finalDate;
  if (!finalDate || finalDate === startDate) return startDate;

  return `${startDate} - ${finalDate}`;
};

export const getEventImageUrl = (image?: string | null): string => {
  const imagePath = image?.trim();
  if (!imagePath) return "/placeholder.svg";

  try {
    const baseUrl = new URL(API_BASE);
    const isAbsoluteUrl = /^[a-z][a-z\d+.-]*:/i.test(imagePath);
    const imageBase = imagePath.startsWith("/") || isAbsoluteUrl
      ? baseUrl
      : new URL("/", baseUrl);

    return new URL(imagePath, imageBase).toString();
  } catch {
    return "/placeholder.svg";
  }
};

export const getGoogleFormUrl = (value?: string | null): string | null => {
  const trimmedValue = value?.trim();
  if (!trimmedValue) return null;

  try {
    const url = new URL(trimmedValue);
    const isGoogleFormsShortLink =
      url.hostname === "forms.gle" && url.pathname.length > 1;
    const isGoogleFormsDocument =
      url.hostname === "docs.google.com" &&
      url.pathname.startsWith("/forms/");

    return url.protocol === "https:" &&
      (isGoogleFormsShortLink || isGoogleFormsDocument)
      ? url.href
      : null;
  } catch {
    return null;
  }
};
