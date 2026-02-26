const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

async function userRegisterController(req, res) {

    const { username, email, password } = req.body

    const isAlreadyRegister = await userModel.findOne({
        $or: [
            { email },
            { username }
        ]
    })

    if (isAlreadyRegister) {
        return res.status(400).json({
            Message: "User with the same email or username already exists"
        })
    }

    const hash = bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        email,
        password: hash
    })

    const token = jwt.sign({
        id: user._id,
        username: user.username
    },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        })

    res.cookie("token", token)

    res.status(200).json({
        message: "User registered successfully",
        user: {
            userId: user._id,
            username: user.username,
            email: user.email
        }
    })
}

async function userLoginController(req, res) {

    const { username, email, password } = req.body

    const user = await userModel.findOne({
        $or: [
            { email },
            { username }
        ]
    })

    if (!user) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    const isPasswordvalid = bcrypt.compare(password, user.password)

    if (!isPasswordvalid) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    const token = jwt.sign({
        userId: user._id,
        username: user.username
    },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"

        })

    res.cookie("token", token)

    res.status(200).json({
        message: "Login successfully",
        user: {
            username: user.username,
            email: user.email,
            token: token
        }
    })
}

module.exports = {
    userRegisterController,
    userLoginController
}