// [NOMO-DECISION] D-013: a picture the user added from their own device
// (collection "images"). Records point to it as "/api/images/<id>" in imageUrl.
// [NOMO-CHANGEPOINT] Phase 3C: move the bytes to cloud storage (S3/Cloudinary)
// and keep only the link here, or drop this model.
import mongoose from 'mongoose';
import { userScopePlugin } from '../plugins/userScope.js';
import { IMAGE_LIMITS } from '../config/images.js';

const imageSchema = new mongoose.Schema({
  contentType: { type: String, required: true, enum: IMAGE_LIMITS.types },
  size:        { type: Number, required: true, max: IMAGE_LIMITS.maxBytes },
  data:        { type: Buffer, required: true },
});

imageSchema.plugin(userScopePlugin);

export const Image = mongoose.models.Image || mongoose.model('Image', imageSchema);
