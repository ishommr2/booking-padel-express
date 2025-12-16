const prisma = require("../../config/prisma");

const getAllCourts = async (req, res) => {
    try {
        const courts = await prisma.court.findMany();

        if (courts.length === 0) {
            res.status(200).json({ message: "Data courts masih kosong!"})
        }

        res.status(200).json({ message: "Data courts ditemukan :", courts})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })
    }
}

const getCourtsById = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const court = await prisma.court.findUnique({
            where: { id },
        })

        if (!court) {
            return res.status(404).json({ message: "Court not found!"})
        }

        res.status(200).json({ message: "Data court ditemukan!", court});
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })
    }
}

const createCourt = async (req, res) => {
    const { name, location, type, pricePerHour } = req.body;
    try {
        const nameCourt = await prisma.court.findFirst({
            where: { name }
        })

        if (nameCourt) {
            return res.status(400).json({ message: "Name court already exist!"})
        }

        const court = await prisma.court.create({
            data: {
                name,
                location,
                type,
                pricePerHour,
            }
        })

        res.status(201).json({ message: "Data court berhasil ditambahkan!", court})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })
    }
}

const updateCourt = async (req, res) => {
    const id = parseInt(req.params.id);
    const { name, location , type, pricePerHour } = req.body;
    try {
        const court = await prisma.court.findUnique({
            where: { id }
        })

        if (!court) {
            return res.status(404).json({ message: "Data court not found!"})
        }

        const updated = await prisma.court.update({
            where: { id },
            data: {
                name,
                location,
                type,
                pricePerHour
            }
        })

        res.status(200).json({ message: "Data court berhasil diupdate!", updated})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })
    }
}

const deleteCourt = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const court = await prisma.court.findUnique({
            where: { id }
        })

        if (!court) {
            return res.status(404).json({ message: "Court not found!"})
        } else {
            await prisma.court.delete({
                where: { id }
            })
        }

        res.status(200).json({ message: "Data court berhasil dihapus"})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: message.error })
    }
}

module.exports = {
    getAllCourts,
    getCourtsById,
    createCourt,
    updateCourt,
    deleteCourt
}