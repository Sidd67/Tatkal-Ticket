import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import Colors from "@/constants/colors";
import { SeatClass } from "@/components/SeatClassSelector";
import BookingConfirmModal, {
  BookingResult,
} from "@/components/BookingConfirmModal";
import { useBooking } from "@/context/BookingContext";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

type Gender = "Male" | "Female" | "Other";

export default function BookingScreen() {
  const C = Colors.light;
  const insets = useSafeAreaInsets();
  const { trainNumber, seatClass } = useLocalSearchParams<{
    trainNumber: string;
    seatClass: string;
  }>();
  const { draft } = useBooking();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Gender>("Male");
  const [isLoading, setIsLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleBook = async () => {
    if (!name.trim()) {
      Alert.alert("Missing Info", "Please enter passenger name");
      return;
    }
    const ageNum = parseInt(age, 10);
    if (!age || isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      Alert.alert("Invalid Age", "Please enter a valid age (1-120)");
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trainNumber,
          passengerName: name.trim(),
          age: ageNum,
          gender,
          seatClass: seatClass as SeatClass,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert("Booking Failed", data.message || "Could not book ticket");
        return;
      }

      setBookingResult(data);
      setShowConfirm(true);
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["train", trainNumber] });
      queryClient.invalidateQueries({ queryKey: ["availability", trainNumber] });
    } catch (e) {
      Alert.alert("Error", "Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setShowConfirm(false);
    router.push("/(tabs)/bookings");
  };

  const classColor =
    seatClass === "Sleeper"
      ? C.sleeper
      : seatClass === "AC3"
        ? C.ac3
        : C.ac2;

  const classBg =
    seatClass === "Sleeper"
      ? C.sleeperLight
      : seatClass === "AC3"
        ? C.ac3Light
        : C.ac2Light;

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
        <Text style={styles.topBarTitle}>Book Ticket</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {draft && (
          <View style={styles.journeyCard}>
            <View style={styles.journeyRoute}>
              <View>
                <Text style={styles.journeyCode}>
                  {draft.source.slice(0, 3).toUpperCase()}
                </Text>
                <Text style={styles.journeyStation}>{draft.source}</Text>
              </View>
              <View style={styles.routeArrow}>
                <Feather name="arrow-right" size={16} color={C.textSecondary} />
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.journeyCode}>
                  {draft.destination.slice(0, 3).toUpperCase()}
                </Text>
                <Text style={styles.journeyStation}>{draft.destination}</Text>
              </View>
            </View>
            <View style={styles.journeyMeta}>
              <Text style={styles.journeyTrain}>{draft.trainName}</Text>
              <View style={[styles.classPill, { backgroundColor: classBg }]}>
                <Text style={[styles.classPillText, { color: classColor }]}>
                  {seatClass}
                </Text>
              </View>
            </View>
            <View style={styles.journeyTime}>
              <Feather name="clock" size={12} color={C.textSecondary} />
              <Text style={styles.journeyTimeText}>{draft.departureTime}</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Passenger Details</Text>

        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.inputWrap}>
              <Feather name="user" size={16} color={C.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Enter passenger name"
                placeholderTextColor={C.textSecondary}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Age</Text>
            <View style={styles.inputWrap}>
              <Feather name="hash" size={16} color={C.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Enter age"
                placeholderTextColor={C.textSecondary}
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
                maxLength={3}
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Gender</Text>
            <View style={styles.genderRow}>
              {(["Male", "Female", "Other"] as Gender[]).map((g) => (
                <Pressable
                  key={g}
                  style={[
                    styles.genderOption,
                    gender === g && {
                      backgroundColor: C.primary,
                      borderColor: C.primary,
                    },
                  ]}
                  onPress={() => setGender(g)}
                >
                  <Text
                    style={[
                      styles.genderText,
                      gender === g && { color: "#fff" },
                    ]}
                  >
                    {g}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.tatkalNote}>
          <Feather name="info" size={14} color={C.accent} />
          <Text style={styles.tatkalNoteText}>
            Tatkal booking applies a premium surcharge. Confirm before booking.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <View
        style={[
          styles.bookBar,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.bookBtn,
            { backgroundColor: C.primary, opacity: isLoading || pressed ? 0.85 : 1 },
          ]}
          onPress={handleBook}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Feather name="check-circle" size={18} color="#fff" />
              <Text style={styles.bookBtnText}>Confirm Tatkal Booking</Text>
            </>
          )}
        </Pressable>
      </View>

      <BookingConfirmModal
        visible={showConfirm}
        result={bookingResult}
        onClose={handleClose}
      />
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
  content: {
    padding: 20,
    paddingTop: 8,
  },
  journeyCard: {
    backgroundColor: Colors.light.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  journeyRoute: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  journeyCode: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  journeyStation: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  routeArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  journeyMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  journeyTrain: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.9)",
    flex: 1,
  },
  classPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  classPillText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  journeyTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  journeyTimeText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.7)",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    marginBottom: 12,
  },
  form: {
    gap: 16,
    marginBottom: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  genderRow: {
    flexDirection: "row",
    gap: 8,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: "center",
    backgroundColor: Colors.light.surface,
  },
  genderText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  tatkalNote: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    backgroundColor: Colors.light.accentLight,
    borderRadius: 12,
    padding: 12,
  },
  tatkalNoteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
    lineHeight: 18,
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
