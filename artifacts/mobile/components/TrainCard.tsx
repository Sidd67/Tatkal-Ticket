import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface Train {
  trainNumber: string;
  trainName: string;
  source: string;
  destination: string;
  departureTime: string;
  availableSleeperSeats: number;
  availableAC3Seats: number;
  availableAC2Seats: number;
}

interface TrainCardProps {
  train: Train;
  onPress: () => void;
}

function SeatBadge({
  label,
  count,
  color,
  bg,
}: {
  label: string;
  count: number;
  color: string;
  bg: string;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeLabel, { color }]}>{label}</Text>
      <Text style={[styles.badgeCount, { color }]}>
        {count > 0 ? count : "Full"}
      </Text>
    </View>
  );
}

export default function TrainCard({ train, onPress }: TrainCardProps) {
  const C = Colors.light;
  const totalAvailable =
    train.availableSleeperSeats +
    train.availableAC3Seats +
    train.availableAC2Seats;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.95, transform: [{ scale: 0.99 }] },
      ]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.trainName}>{train.trainName}</Text>
          <Text style={styles.trainNumber}>#{train.trainNumber}</Text>
        </View>
        <View style={styles.timeContainer}>
          <Feather name="clock" size={13} color={C.textSecondary} />
          <Text style={styles.departureTime}>{train.departureTime}</Text>
        </View>
      </View>

      <View style={styles.routeRow}>
        <View style={styles.stationInfo}>
          <Text style={styles.stationCode}>
            {train.source.slice(0, 3).toUpperCase()}
          </Text>
          <Text style={styles.stationName} numberOfLines={1}>
            {train.source}
          </Text>
        </View>

        <View style={styles.routeCenter}>
          <View style={styles.routeLine}>
            <View style={[styles.dot, { backgroundColor: C.primary }]} />
            <View style={[styles.line, { backgroundColor: C.border }]} />
            <Feather name="chevron-right" size={16} color={C.primary} />
          </View>
        </View>

        <View style={[styles.stationInfo, { alignItems: "flex-end" }]}>
          <Text style={styles.stationCode}>
            {train.destination.slice(0, 3).toUpperCase()}
          </Text>
          <Text style={styles.stationName} numberOfLines={1}>
            {train.destination}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <View style={styles.badges}>
          <SeatBadge
            label="SL"
            count={train.availableSleeperSeats}
            color={C.sleeper}
            bg={C.sleeperLight}
          />
          <SeatBadge
            label="3A"
            count={train.availableAC3Seats}
            color={C.ac3}
            bg={C.ac3Light}
          />
          <SeatBadge
            label="2A"
            count={train.availableAC2Seats}
            color={C.ac2}
            bg={C.ac2Light}
          />
        </View>

        <View style={styles.bookButton}>
          <Text style={styles.bookText}>Book</Text>
          <Feather name="arrow-right" size={14} color={C.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  trainName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  trainNumber: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.light.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  departureTime: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  stationInfo: {
    flex: 1,
  },
  stationCode: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  stationName: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 1,
  },
  routeCenter: {
    flex: 1,
    alignItems: "center",
  },
  routeLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    width: "100%",
    paddingHorizontal: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  line: {
    flex: 1,
    height: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badges: {
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignItems: "center",
  },
  badgeLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  badgeCount: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  bookText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.primary,
  },
});
