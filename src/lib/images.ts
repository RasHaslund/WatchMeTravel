import { ImageManipulator, SaveFormat, type ImageRef } from 'expo-image-manipulator';

async function resizeImage(uri: string, maxSide: number): Promise<ImageRef> {
  const image = await ImageManipulator.manipulate(uri).renderAsync();
  if (Math.max(image.width, image.height) <= maxSide) return image;

  const size = image.width >= image.height ? { width: maxSide } : { height: maxSide };
  return ImageManipulator.manipulate(image).resize(size).renderAsync();
}

async function compressJpeg(uri: string, maxSide: number) {
  const image = await resizeImage(uri, maxSide);
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.75 });
  return result.uri;
}

export function compressAvatar(uri: string) {
  return compressJpeg(uri, 160);
}

export function compressTravelImage(uri: string) {
  return compressJpeg(uri, 1200);
}
