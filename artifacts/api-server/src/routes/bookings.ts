import { Router, type IRouter } from "express";
import { trains } from "../data/trains.js";
import { bookings, Booking } from "../data/bookings.js";

const router: IRouter = Router();

function generatePNR(): string {
  return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

function generateSeatNumber(seatClass: string, bookingCount: number): string {
  const classPrefix: Record<string, string> = {
    Sleeper: "S",
    AC3: "B",
    AC2: "A",
  };
  const prefix = classPrefix[seatClass] ?? "S";
  const coach = Math.floor(bookingCount / 72) + 1;
  const seat = (bookingCount % 72) + 1;
  return `${prefix}${coach}-${seat}`;
}

router.get("/bookings", (_req, res) => {
  res.json(bookings);
});

router.post("/bookings", (req, res) => {
  const { trainNumber, passengerName, age, gender, seatClass } = req.body as {
    trainNumber: string;
    passengerName: string;
    age: number;
    gender: string;
    seatClass: "Sleeper" | "AC3" | "AC2";
  };

  const train = trains.find((t) => t.trainNumber === trainNumber);
  if (!train) {
    res.status(404).json({ message: "Train not found" });
    return;
  }

  let available = false;
  if (seatClass === "Sleeper" && train.availableSleeperSeats > 0) {
    available = true;
    train.availableSleeperSeats -= 1;
  } else if (seatClass === "AC3" && train.availableAC3Seats > 0) {
    available = true;
    train.availableAC3Seats -= 1;
  } else if (seatClass === "AC2" && train.availableAC2Seats > 0) {
    available = true;
    train.availableAC2Seats -= 1;
  }

  if (!available) {
    res.status(400).json({ message: "Tatkal Seats Full" });
    return;
  }

  const pnr = generatePNR();
  const seatNumber = generateSeatNumber(seatClass, bookings.length);

  const booking: Booking = {
    pnr,
    passengerName,
    age,
    gender,
    trainNumber,
    trainName: train.trainName,
    seatNumber,
    seatClass,
    bookingStatus: "Confirmed",
  };

  bookings.push(booking);

  res.json({
    pnr,
    trainName: train.trainName,
    trainNumber,
    passengerName,
    seatNumber,
    seatClass,
    status: "Confirmed",
  });
});

export default router;
