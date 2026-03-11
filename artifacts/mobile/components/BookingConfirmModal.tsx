import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

export interface BookingResult {
  pnr: string;
  trainName: string;
  trainNumber: string;
  passengerName: string;
  seatNumber: string;
  seatClass: string;
  status: string;
}

interface Props {
  visible: boolean;
  result: BookingResult | null;
  onClose: () => void;
}

export default function BookingConfirmModal({ visible, result, onClose }: Props) {
  const C = Colors.light;

  React.useEffect(() => {
    if (visible && result) {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  }, [visible, result]);

  if (!result) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.iconWrap}>
            <View style={[styles.iconCircle, { backgroundColor: C.successLight }]}>
              <Feather name="check-circle" size={40} color={C.success} />
            </View>
          </View>

          <Text style={styles.title}>Booking Confirmed!</Text>
          <Text style={styles.subtitle}>Your Tatkal ticket has been booked</Text>

          <View style={styles.card}>
            <Row label="PNR Number" value={result.pnr} highlight />
            <Row label="Train" value={`${result.trainName} (${result.trainNumber})`} />
            <Row label="Passenger" value={result.passengerName} />
            <Row label="Seat" value={result.seatNumber} />
            <Row label="Class" value={result.seatClass} />
            <Row label="Status" value={result.status} statusBadge />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.doneButton,
              { backgroundColor: C.primary, opacity: pressed ? 0.9 : 1 },
            ]}
            onPress={onClose}
          >
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Row({
  label,
  value,
  highlight,
  statusBadge,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  statusBadge?: boolean;
}) {
  const C = Colors.light;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {statusBadge ? (
        <View style={[styles.statusBadge, { backgroundColor: C.successLight }]}>
          <Text style={[styles.statusText, { color: C.success }]}>{value}</Text>
        </View>
      ) : (
        <Text
          style={[
            styles.rowValue,
            highlight && { color: C.primary, fontFamily: "Inter_700Bold", fontSize: 16 },
          ]}
        >
          {value}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.light.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.border,
    alignSelf: "center",
    marginBottom: 20,
  },
  iconWrap: {
    alignItems: "center",
    marginBottom: 16,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginBottom: 24,
  },
  card: {
    backgroundColor: Colors.light.background,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 24,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  rowValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    flex: 1,
    textAlign: "right",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  doneButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  doneText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
