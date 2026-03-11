import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface Booking {
  pnr: string;
  passengerName: string;
  age: number;
  gender: string;
  trainNumber: string;
  trainName: string;
  seatNumber: string;
  seatClass: string;
  bookingStatus: string;
}

export default function BookingCard({ booking }: { booking: Booking }) {
  const C = Colors.light;

  const classColor =
    booking.seatClass === "Sleeper"
      ? C.sleeper
      : booking.seatClass === "AC3"
        ? C.ac3
        : C.ac2;

  const classBg =
    booking.seatClass === "Sleeper"
      ? C.sleeperLight
      : booking.seatClass === "AC3"
        ? C.ac3Light
        : C.ac2Light;

  const classShort =
    booking.seatClass === "Sleeper"
      ? "SL"
      : booking.seatClass === "AC3"
        ? "3A"
        : "2A";

  return (
    <View style={styles.card}>
      <View style={styles.ticketTop}>
        <View style={styles.trainInfo}>
          <Text style={styles.trainName}>{booking.trainName}</Text>
          <Text style={styles.trainNum}>#{booking.trainNumber}</Text>
        </View>
        <View style={[styles.classBadge, { backgroundColor: classBg }]}>
          <Text style={[styles.classText, { color: classColor }]}>
            {classShort}
          </Text>
        </View>
      </View>

      <View style={styles.perforated}>
        <View style={[styles.perfCircle, styles.perfLeft]} />
        <View style={styles.perfLine} />
        <View style={[styles.perfCircle, styles.perfRight]} />
      </View>

      <View style={styles.ticketBottom}>
        <View style={styles.detailRow}>
          <Feather name="user" size={13} color={C.textSecondary} />
          <Text style={styles.detailValue}>{booking.passengerName}</Text>
          <Text style={styles.detailSep}>·</Text>
          <Text style={styles.detailMuted}>
            {booking.age}y · {booking.gender}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Feather name="map-pin" size={13} color={C.textSecondary} />
          <Text style={styles.detailValue}>{booking.seatNumber}</Text>
        </View>

        <View style={styles.pnrRow}>
          <Text style={styles.pnrLabel}>PNR</Text>
          <Text style={styles.pnrValue}>{booking.pnr}</Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  booking.bookingStatus === "Confirmed"
                    ? C.successLight
                    : C.accentLight,
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    booking.bookingStatus === "Confirmed"
                      ? C.success
                      : C.accent,
                },
              ]}
            >
              {booking.bookingStatus}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...(Platform.OS === "ios"
      ? {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        }
      : { elevation: 2 }),
  },
  ticketTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    paddingBottom: 14,
  },
  trainInfo: {
    flex: 1,
  },
  trainName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  trainNum: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  classBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  classText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  perforated: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: -1,
  },
  perfCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  perfLeft: {
    marginLeft: -10,
  },
  perfRight: {
    marginRight: -10,
  },
  perfLine: {
    flex: 1,
    height: 1,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  ticketBottom: {
    padding: 16,
    paddingTop: 14,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailValue: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  detailSep: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  detailMuted: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  pnrRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  pnrLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
    letterSpacing: 0.5,
  },
  pnrValue: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});
