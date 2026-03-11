import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

import Colors from "@/constants/colors";
import SeatClassSelector, { SeatClass } from "@/components/SeatClassSelector";
import { useBooking } from "@/context/BookingContext";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

async function fetchTrain(trainNumber: string) {
  const res = await fetch(`${API_BASE}/trains`);
  if (!res.ok) throw new Error("Failed to fetch train");
  const trains = await res.json();
  return trains.find((t: any) => t.trainNumber === trainNumber) ?? null;
}

async function fetchAvailability(trainNumber: string) {
  const res = await fetch(`${API_BASE}/trains/${trainNumber}/availability`);
  if (!res.ok) throw new Error("Failed to fetch availability");
  return res.json();
}

export default function TrainDetailScreen() {
  const C = Colors.light;
  const insets = useSafeAreaInsets();
  const { trainNumber } = useLocalSearchParams<{ trainNumber: string }>();
  const { setDraft } = useBooking();
  const [selectedClass, setSelectedClass] = useState<SeatClass>("Sleeper");

  const trainQuery = useQuery({
    queryKey: ["train", trainNumber],
    queryFn: () => fetchTrain(trainNumber),
    enabled: !!trainNumber,
  });

  const availQuery = useQuery({
    queryKey: ["availability", trainNumber],
    queryFn: () => fetchAvailability(trainNumber),
    enabled: !!trainNumber,
    refetchInterval: 5000,
  });

  const train = trainQuery.data;
  const avail = availQuery.data;
  const isLoading = trainQuery.isLoading || availQuery.isLoading;

  const handleBook = () => {
    if (!train) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDraft({
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      source: train.source,
      destination: train.destination,
      departureTime: train.departureTime,
    });
    router.push({
      pathname: "/booking",
      params: { trainNumber: train.trainNumber, seatClass: selectedClass },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <View
        style={[
          styles.topBar,
          { paddingTop: Platform.OS === "web" ? 67 : insets.top + 8 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && { opacity: 0.7 },
          ]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color={C.text} />
        </Pressable>
        <Text style={styles.topBarTitle}>Train Details</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={C.primary} size="large" />
        </View>
      ) : !train ? (
        <View style={styles.center}>
          <Feather name="alert-circle" size={40} color={C.danger} />
          <Text style={styles.errorText}>Train not found</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <Text style={styles.trainName}>{train.trainName}</Text>
              <View style={[styles.badge, { backgroundColor: C.primaryLight }]}>
                <Text style={[styles.badgeText, { color: C.primary }]}>
                  #{train.trainNumber}
                </Text>
              </View>
            </View>

            <View style={styles.routeBox}>
              <View style={styles.stationGroup}>
                <Text style={styles.stationCode}>
                  {train.source.slice(0, 3).toUpperCase()}
                </Text>
                <Text style={styles.stationName}>{train.source}</Text>
              </View>

              <View style={styles.routeMid}>
                <View style={[styles.dot, { backgroundColor: C.primary }]} />
                <View style={styles.dashes}>
                  {[...Array(6)].map((_, i) => (
                    <View key={i} style={[styles.dash, { backgroundColor: C.border }]} />
                  ))}
                </View>
                <Feather name="chevron-right" size={20} color={C.primary} />
              </View>

              <View style={[styles.stationGroup, { alignItems: "flex-end" }]}>
                <Text style={styles.stationCode}>
                  {train.destination.slice(0, 3).toUpperCase()}
                </Text>
                <Text style={styles.stationName}>{train.destination}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Feather name="clock" size={14} color={C.textSecondary} />
                <Text style={styles.infoLabel}>Departure</Text>
                <Text style={styles.infoValue}>{train.departureTime}</Text>
              </View>
              <View style={[styles.infoSep, { backgroundColor: C.border }]} />
              <View style={styles.infoItem}>
                <Feather name="tag" size={14} color={C.textSecondary} />
                <Text style={styles.infoLabel}>Type</Text>
                <Text style={styles.infoValue}>Tatkal</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Select Class</Text>

          {avail ? (
            <SeatClassSelector
              selected={selectedClass}
              onChange={setSelectedClass}
              sleeperCount={avail.sleeper}
              ac3Count={avail.ac3}
              ac2Count={avail.ac2}
            />
          ) : (
            <ActivityIndicator color={C.primary} />
          )}

          <Text style={styles.sectionTitle}>Availability</Text>

          <View style={styles.availGrid}>
            <AvailRow
              label="Sleeper (SL)"
              count={avail?.sleeper ?? train.availableSleeperSeats}
              color={C.sleeper}
              bg={C.sleeperLight}
            />
            <AvailRow
              label="AC 3 Tier (3A)"
              count={avail?.ac3 ?? train.availableAC3Seats}
              color={C.ac3}
              bg={C.ac3Light}
            />
            <AvailRow
              label="AC 2 Tier (2A)"
              count={avail?.ac2 ?? train.availableAC2Seats}
              color={C.ac2}
              bg={C.ac2Light}
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {train && (
        <View
          style={[
            styles.bookBar,
            {
              paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16,
            },
          ]}
        >
          <Pressable
            style={({ pressed }) => [
              styles.bookBtn,
              { backgroundColor: C.primary, opacity: pressed ? 0.9 : 1 },
            ]}
            onPress={handleBook}
          >
            <Feather name="ticket" size={18} color="#fff" />
            <Text style={styles.bookBtnText}>Book {selectedClass} Ticket</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function AvailRow({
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
    <View style={styles.availRow}>
      <View style={[styles.availDot, { backgroundColor: color }]} />
      <Text style={styles.availLabel}>{label}</Text>
      <View style={[styles.availBadge, { backgroundColor: bg }]}>
        <Text style={[styles.availCount, { color }]}>
          {count > 0 ? `${count} seats` : "Full"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  topBarTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.danger,
  },
  content: {
    padding: 20,
    paddingTop: 8,
  },
  heroCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...(Platform.OS === "ios"
      ? {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.07,
          shadowRadius: 12,
        }
      : { elevation: 3 }),
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  trainName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  routeBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  stationGroup: {
    flex: 1,
  },
  stationCode: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  stationName: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  routeMid: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dashes: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  dash: {
    width: 4,
    height: 1,
  },
  infoRow: {
    flexDirection: "row",
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
  },
  infoItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  infoSep: {
    width: 1,
    marginVertical: 4,
  },
  infoLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    marginBottom: 12,
  },
  availGrid: {
    gap: 8,
  },
  availRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  availDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  availLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  availBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  availCount: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  bookBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Colors.light.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
  },
  bookBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
