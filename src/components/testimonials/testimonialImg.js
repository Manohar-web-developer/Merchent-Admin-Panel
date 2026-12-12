const IMG = import.meta.env.VITE_API_IMAGE_URL_TESTIMONAIL || "";
export const testimonialImg = (img) => (img?.startsWith("http") ? img : `${IMG}${img}`);
