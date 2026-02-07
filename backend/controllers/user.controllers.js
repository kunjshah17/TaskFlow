import { User } from "../models/user.models.js"
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import bcrypt from "bcrypt";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";
import jwt from "jsonwebtoken";
const options = {
    httpOnly: true,
    secure: false, // false for dev
    sameSite: 'lax' // needed for localhost cross-port
}
export const registerUser = asyncHandler(async (req, res) => {

    const { fullName, email, password } = req.body;
    const newUser = { fullName, email, password };

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new ApiError(409, "Email already registered");
    }

    const createdUser = await User.create(newUser);
    const userResponse = createdUser.toJSON()
    delete userResponse.password;


    console.log(userResponse);
    return res.status(201).json(
        new ApiResponse(201, "User Created Succesfully", userResponse)
    );

}
);

export const loginUser = asyncHandler(async (req, res) => {
    const { email, password: inputPassword } = req.body;

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
        throw new ApiError(401, "Email not found");
    }

    const { _id, role, fullName } = existingUser;

    const isMatch = await bcrypt.compare(inputPassword, existingUser.password)
    if (!isMatch) {
        throw new ApiError(400, "Incorrect password");
    }

    const accessToken = generateAccessToken(_id, role, email, fullName);
    const refreshToken = generateRefreshToken(_id, role);
    existingUser.refreshToken = refreshToken;

    const savedUser = await existingUser.save();
    const loggedUser = savedUser.toJSON();
    delete loggedUser.password;
    delete loggedUser.refreshToken;

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, "User loging succesfully", loggedUser)
        )
});
export const refreshAccessToken = asyncHandler(async (req, res) => {
    const inputRefreshToken = req.cookies.refreshToken;
    if (!inputRefreshToken) {
        throw new ApiError(400, "Refresh token not found")
    }
    let decoded;
    try {
        decoded = jwt.verify(inputRefreshToken, process.env.REFRESH_SECRET);
    } catch (error) {
        throw new ApiError(401, error.message);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
        throw new ApiError(400, "User not found");
    }
    if (user.refreshToken != inputRefreshToken) {
        throw new ApiError(401, "Unauthorized request")
    }

    const accessToken = generateAccessToken(user._id, user.role, user.email, user.fullName);

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .json(
            new ApiResponse(200, "Access Token successfully refreshed")
        )
});
export const logOut = asyncHandler(async (req, res) => {

    await User.findByIdAndUpdate(
        req.user.id,
        { $unset: { refreshToken: "" } },
        { new: true }
    );

    res.clearCookie("refreshToken", options);

    res.status(200).json(
        new ApiResponse(200, "User logged out successfully")
    );
});