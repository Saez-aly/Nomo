// Own pictures (D-013). Shrinks the photo on the device, then sends it.
import { useMutation } from '@tanstack/react-query';
import { uploadImage } from '../data/images';
import { shrinkImage } from '../lib/shrinkImage';

export function useUploadImage() {
  return useMutation({
    mutationFn: async (file: File) => uploadImage(await shrinkImage(file)),
  });
}
