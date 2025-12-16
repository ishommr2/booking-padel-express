const prisma = require("../../config/prisma");
const timeToDateTime  = require("../utils/timeHelper");

const getAllBookings = async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            include: {
                court: true,
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        if (bookings.length === 0) {
            return res.status(400).json({ message: "Data bookings masih kosong!"})
        }

        const formatted = bookings.map(b => ({
            id: b.id,
            court: b.court.name,
            userName: b.user.name,
            bookingDate: b.bookingDate.toISOString().split("T")[0],
            startTime: b.startTime,
            endTime: b.endTime,
            totalPrice: b.totalPrice,
            status: b.status
        }));

        res.status(200).json({ message: "Data bookings ditemukan!", formatted })
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error })
    }
}

const createBooking = async (req, res) => {
    const { courtId, date, startTime, endTime, totalPrice } = req.body;
    const userId = req.user?.id; 
    try {
        if (!courtId || !date || !startTime || !endTime ) {
            return res.status(400).json({ message: "Missing require fields!" })
        }

        const startAt = timeToDateTime(startTime);
        const endAt = timeToDateTime(endTime);

        const courtIdNum = Number(courtId);
        if (isNaN(courtId)) {
            return res.status(400).json({ message: "courtId must be a valid number!"})
        }

        // Validasi court tersedia
        const courtExist = await prisma.court.findUnique({
            where: { id: courtIdNum }
        })

        if (!courtExist) {
            return res.status(404).json({ message: "Court not found!" })
        }

        // Validasi time
        if (startAt >= endAt ) {
            return res.status(400).json({ message: "startTime must be less than endTime!" })
        }

        const bookingDate = new Date();

        // Check overlap bookings
        const overlap = await prisma.booking.findFirst({
            where: {
                courtId: courtIdNum,
                bookingDate: {
                    equals: bookingDate
                },
                AND: [
                    { startTime: { lt : endAt }},
                    { endTime: { lt : startAt }}
                ],
                status: "PENDING"
            }
        })

        if (overlap) {
            return res.status(409).json({ message: "Selected time slot is not available" });
        }

        const booking = await prisma.booking.create({
            data: {
                userId,
                courtId: courtIdNum,
                bookingDate,
                startTime: startAt,
                endTime: endAt,
                totalPrice: totalPrice ?? courtExist.pricePerHour,
                status: "PENDING"
            },
            include: {
                court: true,
                select: {
                    user: {
                        name: true,
                        email: true
                    }
                }
            }
        })

        res.status(201).json({ message : "Booking berhasil!", booking })
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error })
    }
}

const deleteBooking = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const booking = await prisma.booking.findUnique({
            where: { id }
        })

        if (!booking) {
            return res.status(404).json({ message: "Booking not found!" })
        }

        await prisma.booking.delete({
            where: { id }
        })

        res.status(200).json({ message: "Booking berhasil dihapus!"})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error : error })
    }
}

module.exports = {
    getAllBookings,
    createBooking,
    deleteBooking
}