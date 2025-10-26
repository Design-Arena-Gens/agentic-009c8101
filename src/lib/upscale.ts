const TARGET_WIDTH = 3840;
const TARGET_HEIGHT = 2160;

const JPEG_QUALITY = 0.92;

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid file result"));
      }
    };
    reader.readAsDataURL(file);
  });

const loadImageElement = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to load image"));
    };
    image.src = objectUrl;
  });

const drawToCanvas = (image: HTMLImageElement): string => {
  const canvas = document.createElement("canvas");
  canvas.width = TARGET_WIDTH;
  canvas.height = TARGET_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context not available");
  }

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const scale = Math.max(
    TARGET_WIDTH / image.width,
    TARGET_HEIGHT / image.height,
  );

  const targetWidth = image.width * scale;
  const targetHeight = image.height * scale;
  const offsetX = (TARGET_WIDTH - targetWidth) / 2;
  const offsetY = (TARGET_HEIGHT - targetHeight) / 2;

  ctx.drawImage(image, offsetX, offsetY, targetWidth, targetHeight);
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
};

export type UpscaleResult = {
  originalUrl: string;
  enhancedUrl: string;
  resolution: {
    original: { width: number; height: number };
    enhanced: { width: number; height: number };
  };
};

export const upscaleTo4K = async (file: File): Promise<UpscaleResult> => {
  const [originalUrl, image] = await Promise.all([
    fileToDataUrl(file),
    loadImageElement(file),
  ]);
  const enhancedUrl = drawToCanvas(image);
  const { width, height } = image;

  return {
    originalUrl,
    enhancedUrl,
    resolution: {
      original: { width, height },
      enhanced: { width: TARGET_WIDTH, height: TARGET_HEIGHT },
    },
  };
};

export const UPSCALE_TARGET = {
  width: TARGET_WIDTH,
  height: TARGET_HEIGHT,
} as const;
