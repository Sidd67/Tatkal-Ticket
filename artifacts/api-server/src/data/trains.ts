export interface Train {
  trainNumber: string;
  trainName: string;
  source: string;
  destination: string;
  departureTime: string;
  availableSleeperSeats: number;
  availableAC3Seats: number;
  availableAC2Seats: number;
}

export const trains: Train[] = [
  {
    trainNumber: "12418",
    trainName: "Prayagraj Express",
    source: "Prayagraj",
    destination: "Delhi",
    departureTime: "22:30",
    availableSleeperSeats: 45,
    availableAC3Seats: 20,
    availableAC2Seats: 10,
  },
  {
    trainNumber: "12301",
    trainName: "Howrah Rajdhani",
    source: "Kolkata",
    destination: "Delhi",
    departureTime: "16:55",
    availableSleeperSeats: 60,
    availableAC3Seats: 30,
    availableAC2Seats: 15,
  },
  {
    trainNumber: "12951",
    trainName: "Mumbai Rajdhani",
    source: "Mumbai",
    destination: "Delhi",
    departureTime: "17:00",
    availableSleeperSeats: 50,
    availableAC3Seats: 25,
    availableAC2Seats: 12,
  },
  {
    trainNumber: "12627",
    trainName: "Karnataka Express",
    source: "Bangalore",
    destination: "Delhi",
    departureTime: "20:15",
    availableSleeperSeats: 80,
    availableAC3Seats: 40,
    availableAC2Seats: 18,
  },
  {
    trainNumber: "12431",
    trainName: "Trivandrum Rajdhani",
    source: "Trivandrum",
    destination: "Delhi",
    departureTime: "11:00",
    availableSleeperSeats: 40,
    availableAC3Seats: 18,
    availableAC2Seats: 8,
  },
  {
    trainNumber: "12005",
    trainName: "Shatabdi Express",
    source: "Delhi",
    destination: "Amritsar",
    departureTime: "07:20",
    availableSleeperSeats: 0,
    availableAC3Seats: 35,
    availableAC2Seats: 20,
  },
  {
    trainNumber: "12723",
    trainName: "Telangana Express",
    source: "Hyderabad",
    destination: "Delhi",
    departureTime: "06:25",
    availableSleeperSeats: 70,
    availableAC3Seats: 32,
    availableAC2Seats: 14,
  },
  {
    trainNumber: "12909",
    trainName: "Garib Rath",
    source: "Mumbai",
    destination: "Jaipur",
    departureTime: "22:45",
    availableSleeperSeats: 90,
    availableAC3Seats: 45,
    availableAC2Seats: 0,
  },
  {
    trainNumber: "12648",
    trainName: "Kongu Express",
    source: "Chennai",
    destination: "Coimbatore",
    departureTime: "15:30",
    availableSleeperSeats: 55,
    availableAC3Seats: 22,
    availableAC2Seats: 9,
  },
  {
    trainNumber: "12002",
    trainName: "Bhopal Shatabdi",
    source: "Delhi",
    destination: "Bhopal",
    departureTime: "06:15",
    availableSleeperSeats: 0,
    availableAC3Seats: 50,
    availableAC2Seats: 25,
  },
];
