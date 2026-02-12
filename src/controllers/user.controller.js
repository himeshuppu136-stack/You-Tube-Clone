import { asyncHandeler } from "../util/asyncHandeler.js";
import { apiError } from "../util/apiError.js"
import { apiResponse } from "../util/apiResponse.js"
import { User } from "../models/user.model.js";
import { uploadCloudinary } from "../util/cloudinary.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose";

const generateTokens = async (userId) => {
    const user = await User.findById(userId);
    const accessToken = await user.createAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    user.save({ validateBeforesave: false });

    return { refreshToken, accessToken }
}

const registerUser = asyncHandeler(async (req, res) => {
    // get user credentials from frontend(name,email,passwords,etc)
    // validation
    // check if user alredy exists (using email ot unique username)
    // check for image,avatar
    // upload them to cloudinary
    // create object -> store it in database using user.model.js
    // remove password and refresh token field from response
    // check user creation
    // return res

    const { username, email, fullName, password } = req.body;
    if (
        [username, email, fullName, password].some((field) => field?.trim() === "")
    ) {
        throw new apiError(400, "All fields are required")
    }
    const userExist = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (userExist) {
        throw new apiError(400, "User already exists")
    }
    console.log(req.files);
    const avatarLocalPath = req.files?.avatar[0]?.path;
    console.log(avatarLocalPath);
    const coverImageLocalPath = req.files?.coverImage[0]?.path;
    console.log("coverImage path", coverImageLocalPath)
    if (!avatarLocalPath) throw new apiError(400, "Avatar most be present")
    const avatar = await uploadCloudinary(avatarLocalPath);
    console.log(avatar)
    const coverImage = await uploadCloudinary(coverImageLocalPath);
    console.log("coverImage", coverImage)
    const user = await User.create({
        username: username,
        email: email,
        fullName: fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        password: password
    })
    const createduser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if (!createduser) {
        throw new apiError(500, "Something went wrong in user creartion")
    }
    return res.send(201).json(
        new apiResponse(200, createduser, "user created")
    )
})

const loginUser = asyncHandeler(async (req, res) => {
    // req body -> data
    // username or email
    //find the user
    //password check
    //access and referesh token
    //send cookie
    console.log(req.body)
    const { username, email, password } = req.body;
    if (!username && !email) {
        throw new apiError(400, "Enter Credentials");
    }

    const user = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (!user) {
        throw new apiError(404, "User not found");
    }
    console.log(user)
    if (!password) return new apiError(401, "enter password")

    const verifyPassword = await user.isPasswordCorrect(password);
    if (!verifyPassword) throw new apiError(401, "Password Incorrect")

    const { accessToken, refreshToken } = await generateTokens(user._id)

    const loggedinUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: true
    }

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new apiResponse(200, {
                user: loggedinUser, accessToken, refreshToken
            })
        )
})

const logoutUser = asyncHandeler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1 // this removes the field from document
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new apiResponse(200, {}, "User logged Out"))
})

const refreshAccessTokens = asyncHandeler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) throw new apiError(401, "Unauthorized request")

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
        console.log(decodedToken)
        const user = await User.findById(decodedToken._id);

        if (!user) throw new apiError(401, "Unauthorized error")
            console.log(user)
        console.log(incomingRefreshToken)
        console.log(user.refreshToken)
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new apiError(401, "Refresh token is expired or used")
        }

        const { accessToken, refreshToken } = await generateTokens(user._id);

        const options = {
            httpOnly: true,
            secure: true
        }

        res.status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json(
                new apiResponse(200,
                { accessToken, refreshToken },
                "access token refreshed")
            )
    } catch (error) {
        throw new apiError("error in refreshing access token", error)
    }
})

const changePassword = asyncHandeler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (oldPassword == newPassword) throw new apiError(401, "Password matching with the previous one")

    const user = await User.findById(req.user?._id);
    console.log(user)
    console.log(oldPassword)
    const verifyPassword = await user.isPasswordCorrect(oldPassword);
    if (!verifyPassword) throw new apiError(401, "Password incorrect")

    user.password = newPassword;
    user.save({ validateBeforesave: false })

    return res.status(200)
        .json(new apiResponse(200,
            {},
            "Password changed succesfully"
        ))
})

const getUser = asyncHandeler(async (req, res) => {
    return res.status(200)
        .json(
            new apiResponse(200,
            {
                user: req.user
            },
            "User fetched succesfully")
        )
})

const updateUserDetails = asyncHandeler(async (req, res) => {
    const { fullName, username, email } = req.body;

    if (!fullName || !email || !username) {
        throw new apiError(400, "All fields are required")
    }

    const verifyForUniqueUsername = await User.findOne({ username,
        _id: { $ne: req.user._id }
     });
    if (verifyForUniqueUsername) throw new apiError(400, "Username not unique");

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                fullName: fullName,
                email: email
            }
        },
        {
            new: true
        }
    ).select("-password -refreshToken")

    return res
        .status(200)
        .json(new apiResponse(200, updatedUser, "Account details updated successfully"))
})

const updateAvatar = asyncHandeler(async (req, res) => {
    console.log(req.file)
    const avatrLocalPath = req.file?.path
    if (!avatrLocalPath) throw new apiError(400, "Avatar file is missing")

    const avatar = await uploadCloudinary(avatrLocalPath)

    const user = await User.findByIdAndUpdate(req.user?._id,{
        $set: {
            avatar: avatar.url
        }
    },
        {
            new: true
        }
    ).select("-password -refreshToken")

    return res
        .status(200)
        .json(
            new apiResponse(200, user, "Avatar image updated successfully")
        )
})

const updateCoverImage = asyncHandeler(async (req,res) => {
    const CoverImageLocalPath = req.file?.path
    if (!CoverImageLocalPath) throw new apiError(400, "Cover Image file is missing")

    const CoverImage = await uploadCloudinary(CoverImageLocalPath)

    const user = await User.findByIdAndUpdate(req.user?._id,{
        $set: {
            CoverImage: CoverImage.url
        }
    },
        {
            new: true
        }
    ).select("-password -refreshToken")

    return res
        .status(200)
        .json(
            new apiResponse(200, user, "CoverImage image updated successfully")
        )
})

const getChannelProfile = asyncHandeler(async (req, res) => {
    const { username } = req.params;
    if (!username.trim()) throw new apiError(404, "Channel not found")

    const channel = await User.aggregate([
        {
            $match: { username }
        },
        {
            $lookup: {
                from: "Subscription",
                localField: "_id",
                foriegnField: "channel",
                as: "subscribers"
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foriegnField: "subscriber",
                as: "Subscribedto"
            }
        },
        {
            $addFields: {
                subscriberCount: {
                    $size: $subscribers
                },
                channelsSubscribedToCount: {
                    $size: "$subscribedTo"
                },
                isSubscribed: {
                    $cond: {
                        $if: { $in: [req.user?._id, "$subscribers.subscribe"] },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                fullName: 1,
                username: 1,
                subscribersCount: 1,
                channelsSubscribedToCount: 1,
                isSubscribed: 1,
                avatar: 1,
                coverImage: 1,
                email: 1

            }
        }
    ])

    if (!channel?.length) throw new apiError(404, "channel does not exists")

    return res.status(200)
        .json(
            new apiResponse(200, channel[0], "User channel fetched succesfully")
        )

})

const getWatchHistory = asyncHandeler(async (req, res) => {
    const user = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foriegnField: "_id",
                as: "watchHistory",
                pipeline: [{
                    $lookup: {
                        from: "users",
                        localField: "owner",
                        foriegnField: "_id",
                        as: owner,
                        pipeline: [{
                            $project: {
                                fullname: 1,
                                username: 1,
                                avatar: 1
                            }
                        }]
                    }
                }]
            }
        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                }
            }
        }
    ])

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            user[0].watchHistory,
            "Watch history fetched successfully"
        )
    )

})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessTokens,
    changePassword,
    getUser,
    updateUserDetails,
    updateAvatar,
    updateCoverImage,
    getChannelProfile,
    getWatchHistory
}