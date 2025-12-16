const prisma = require("../../config/prisma");
const bcrpyt = require("bcrypt");
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const emailExisting = await prisma.user.findUnique({
            where: { email }
        })

        if (emailExisting) {
            return res.status(400).json({ message: "Email already exist!"})
        }

        const hashed = await bcrpyt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashed,
            }
        })

        res.status(201).json({ message: "Register successfully!", newUser})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })
    }
}

const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user= await prisma.user.findUnique({
            where:  { email }
        })

        if (!user) {
            return res.status(404).json({ message: "User not found!"})
        }

        if (user) {
            const match = await bcrpyt.compare(password, user.password);
            const token = jwt.sign({
                id: user.id, email: user.email, role: user.role
            }, process.env.JWT_SECRET,
        { expiresIn: "1H"})

        if (match) {
            res.status(200).json({ message: "Login successfully!", token })
        } else {
            res.status(403).json({ message: "Email atau password salah!"})
        }
    }
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })    
    }
}

module.exports = {
    registerUser,
    login
}