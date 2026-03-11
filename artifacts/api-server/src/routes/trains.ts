import { Router, type IRouter } from "express";
import { trains } from "../data/trains.js";

const router: IRouter = Router();

router.get("/trains", (_req, res) => {
  res.json(trains);
});

router.get("/trains/search", (req, res) => {
  const { source, destination } = req.query as {
    source?: string;
    destination?: string;
  };

  if (!source || !destination) {
    res.status(400).json({ message: "source and destination are required" });
    return;
  }

  const results = trains.filter(
    (t) =>
      t.source.toLowerCase() === source.toLowerCase() &&
      t.destination.toLowerCase() === destination.toLowerCase()
  );

  res.json(results);
});

router.get("/trains/:trainNumber/availability", (req, res) => {
  const { trainNumber } = req.params;
  const train = trains.find((t) => t.trainNumber === trainNumber);

  if (!train) {
    res.status(404).json({ message: "Train not found" });
    return;
  }

  res.json({
    trainNumber: train.trainNumber,
    trainName: train.trainName,
    sleeper: train.availableSleeperSeats,
    ac3: train.availableAC3Seats,
    ac2: train.availableAC2Seats,
  });
});

export default router;
