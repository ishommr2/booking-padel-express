const express = require("express");
const router = express.Router();
const adminMiddleware = require("../middlewares/adminMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");
const authController = require("../controllers/authController");
const courtController = require("../controllers/courtsController");
const courtScheduleController = require("../controllers/courtScheduleController");
const bookingController = require("../controllers/bookingController");

// Routes Auth
router.post("/register", authController.registerUser);
router.post("/login", authController.login);

// Routes Court
router.get("/courts", authMiddleware, adminMiddleware, courtController.getAllCourts);
router.get("/courts/:id", authMiddleware, adminMiddleware, courtController.getCourtsById);
router.post("/courts", authMiddleware, adminMiddleware, courtController.createCourt);
router.put("/courts/:id", authMiddleware, adminMiddleware, courtController.updateCourt);
router.delete("/courts/:id", authMiddleware, adminMiddleware, courtController.deleteCourt);

// Routes Court Availability
router.get("/courts/:courtId/availability", authMiddleware, adminMiddleware, courtScheduleController.getAllCourtSchedule);
router.get("/courts/:courtId/availability/:id", authMiddleware, adminMiddleware, courtScheduleController.getCourtScheduleById);
router.post("/courts/:courtId/availability", authMiddleware, adminMiddleware, courtScheduleController.addAvailability);
router.delete("/courts/:courtId/availability/:id", authMiddleware, adminMiddleware, courtScheduleController.deleteAvailability);

// Routes Booking
router.get("/user/bookings", authMiddleware, bookingController.getAllBookings);
router.post("/user/bookings", authMiddleware, bookingController.createBooking);
router.delete("/user/bookings/:id", authMiddleware, adminMiddleware, bookingController.deleteBooking);


module.exports = router