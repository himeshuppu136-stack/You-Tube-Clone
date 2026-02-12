import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: [true, "This Username is already taken"], //generate the msg if username not uniue
        trim: true,
        index: true,//index is used so that iterating through database causes O(log n) TC
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    fullName: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    avatar: {
        type: String, // cloudinary url
        required: true,
    },
    coverImage: {
        type: String, // cloudinary url
    },
    watchHistory: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Video"
    }],
    password: {
        type: String,
        required: [true, 'Password is required']
    },
    refreshToken: {
        type: String
    }//there are two types of tokens access and refresh tokens when a user logs in he gets both tokens.access token is used to call apis from the server, its serves as a key. Access token expire fast when an access token expires the server checks for refresh token, If the refresh token is valid the system gives a new access token to call apis. When the refresh tokens also expires the user gets logged out and he/she has to again log in to get a new set of tokens. This syystem is used bcz Long life -> Unsafe if stolen, Short life -> Login again & again
},
    {
        timestamps: true
    }
)

userSchema.pre("save",async function (next){
    if(!this.isModified("password")) return ;
    this.password= await bcrypt.hash(this.password,10) //encrypts the password
})

userSchema.methods.isPasswordCorrect=async function (password){
    console.log(this.password)
    console.log(password)
    return await bcrypt.compare(password,this.password);
}

userSchema.methods.createAccessToken = function () {
    return jwt.sign({
        _id: this._id,
        username: this.username,
        email: this.email,
        fullName: this.fullName
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY
    }
    )
}
/*
    JWT is like a ticket.
    Think of a movie ticket 🎟️

        You buy the ticket once (login)

        The ticket has:

        Your seat number (user data)

        Show time (ACCESS_TOKEN_EXPIRY)

        Theater stamp (ACCESS_TOKEN_SECRET)

        At the gate, the guard checks the ticket, not your payment again

    JWT works the same way.

    It create a token when is valid for the specified duration when a option is performed the token can be used to check if the user is logged in
*/

userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id: this._id,
            
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const User = mongoose.model("user", userSchema)