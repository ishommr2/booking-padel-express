const prisma = require("../../config/prisma");
const timeToDateTime  = require("../utils/timeHelper");

const getAllCourtSchedule = async (req, res) => {
    const { courtId } = parseInt(req.params.id);
    try {
        const courtSchedule = await prisma.courtAvailability.findMany({
            where: { courtId },
            orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }]
        });

        if (courtSchedule.length === 0) {
            res.status(200).json({ message: "Data courts masih kosong!"})
        }

        res.status(200).json({ message: "Data court schedule ditemukan :", courtSchedule})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error })
    }
}

const getCourtScheduleById = async (req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid schedule id" });
    }
    try {
        const courtSchedule = await prisma.courtAvailability.findUnique({
            where: { id }
        })

        if (!courtSchedule) {
            return res.status(404).json({ message: "Court schedule not found!"})
        }

        res.status(200).json({ message: "Data Court schedule ditemukan ", courtSchedule})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error })
    }
} 

const addAvailability = async (req, res) => {
    const  courtIdNum = Number(req.params.courtId);
    const { dayOfWeek, startTime, endTime } = req.body;

    if (isNaN(courtIdNum)) {
     return res.status(400).json({ message: "courtId must be a valid number!" });
    }
    
    try {
        if (dayOfWeek < 0 || dayOfWeek > 6) {
            return res.status(400).json({ message : "dayOfWeek hanya 0-6"})
        }    

        if (!startTime || !endTime) {
            return res.status(400).json({ message: "Time is required!"})
        }

        const startAt = timeToDateTime(startTime);
        const endAt = timeToDateTime(endTime);

        if (startAt >= endAt) {
            return res.status(400).json({ message : "startTime must be less than endTime"})
        }

        const timeExisting = await prisma.courtAvailability.findFirst({
            where: {
                courtId: courtIdNum,
                dayOfWeek,
                AND: [
                    { startTime: { lt: endAt }},
                    { endTime: { lt: startAt }}
                ]
            }
        });

        if (timeExisting) {
            return res.status(400).json({ message: "Time is already existing on another schedule!"})
        }

        const availability = await prisma.courtAvailability.create({
            data: {
                courtId: Number(courtIdNum),
                dayOfWeek,
                startTime: startAt,
                endTime: endAt
            }
        })

        res.status(201).json({ message: "Add court schedule successfully!", availability })
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error })
    }
}

const deleteAvailability = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const courtSchedule = await prisma.courtAvailability.delete({
            where: { id }
        })

        res.status(200).json({ message : "Data court schedule berhasil dihapus!"})
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: message.error })
    }
}

module.exports = {
    getAllCourtSchedule,
    getCourtScheduleById,
    addAvailability,
    deleteAvailability
}