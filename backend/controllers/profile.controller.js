import { deleteFromCloudinary, getPublicIdFromUrl, uploadCloudinary } from "../utils/cloudinary.js";
import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";


export const uploadFile = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw new ApiError(400, "File not received");
    }
    const url = await uploadCloudinary(req.file.path);
    if (!url) {
        throw new ApiError(500, "Cloudinary Upload Error");
    }
    const user = await User.findById(req.user.id);
    if (!user) {
        throw new ApiError(400, "User not found");
    }
    if (user.profilePhoto) {
        const publicId = getPublicIdFromUrl(user.profilePhoto);
        await deleteFromCloudinary(publicId);
    }

    user.profilePhoto = url;
    await user.save();

    res.status(201).json(
        new ApiResponse(201, "Profile photo updated successfully", user)
    )
})


export const removeProfilePhoto = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.profilePhoto) {
        try {
            const publicId = getPublicIdFromUrl(user.profilePhoto);
            await deleteFromCloudinary(publicId);
        } catch (error) {
            console.error("Error deleting from Cloudinary:", error);
        }
        user.profilePhoto = null;
        await user.save();
    }

    res.status(200).json(
        new ApiResponse(200, "Profile photo removed successfully", user)
    )
})

