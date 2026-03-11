import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import Colors from "@/constants/colors";
import TrainCard from "@/components/TrainCard";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

async function fetchTrains() {
  const res = await fetch(`${API_BASE}/trains`);
  if (!res.ok) throw new Error("Failed to fetch trains");
  return res.json();
}

async function searchTrains(source: string, destination: string) {
  const res = await fetch(
    `${API_BASE}/trains/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`
  );
  if (!res.ok) throw new Error("Failed to search");
  return res.json();
}

const POPULAR_ROUTES = [
  { source: "Delhi", destination: "Mumbai" },
  { source: "Prayagraj", destination: "Delhi" },
  { source: "Kolkata", destination: "Delhi" },
  { source: "Bangalore", destination: "Delhi" },
];

export default function SearchScreen() {
  const C = Colors.light;
  const insets = useSafeAreaInsets();

  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [searched, setSearched] = useState(false);
  const [searchParams, setSearchParams] = useState({ source: "", destination: "" });

  const allTrainsQuery = useQuery({
    queryKey: ["trains"],
    queryFn: fetchTrains,
  });

  const searchQuery = useQuery({
    queryKey: ["trains", "search", searchParams.source, searchParams.destination],
    queryFn: () => searchTrains(searchParams.source, searchParams.destination),
    enabled: searched && !!searchParams.source && !!searchParams.destination,
  });

  const handleSearch = useCallback(() => {
    if (!source.trim() || !destination.trim()) return;
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setSearchParams({ source: source.trim(), destination: destination.trim() });
    setSearched(true);
  }, [source, destination]);

  const handleSwap = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSource(destination);
    setDestination(source);
    if (searched) {
      setSearchParams({ source: destination, destination: source });
    }
  };

  const handleClear = () => {
    setSource("");
    setDestination("");
    setSearched(false);
    setSearchParams({ source: "", destination: "" });
  };

  const handlePopular = (s: string, d: string) => {
    setSource(s);
    setDestination(d);
    setSearchParams({ source: s, destination: d });
    setSearched(true);
  };

  const trains =
    searched
      ? searchQuery.data ?? []
      : allTrainsQuery.data ?? [];

  const isLoading = searched ? searchQuery.isLoading : allTrainsQuery.isLoading;
  const isError = searched ? searchQuery.isError : allTrainsQuery.isError;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.container, { backgroundColor: C.background }]}>
        <View
          style={[
            styles.header,
            {
              paddingTop: Platform.OS === "web" ? 67 : insets.top + 16,
            },
          ]}
        >
          <Text style={styles.headerTitle}>Tatkal Booking</Text>
          <Text style={styles.headerSubtitle}>Book your train ticket instantly</Text>

          <View style={styles.searchCard}>
            <View style={styles.inputRow}>
              <Feather name="map-pin" size={16} color={C.primary} />
              <TextInput
                style={styles.input}
                placeholder="From (e.g. Delhi)"
                placeholderTextColor={C.textSecondary}
                value={source}
                onChangeText={setSource}
                returnKeyType="next"
                autoCapitalize="words"
              />
            </View>

            <Pressable style={styles.swapBtn} onPress={handleSwap}>
              <Feather name="repeat" size={18} color={C.primary} />
            </Pressable>

            <View style={styles.dividerLine} />

            <View style={styles.inputRow}>
              <Feather name="flag" size={16} color={C.accent} />
              <TextInput
                style={styles.input}
                placeholder="To (e.g. Mumbai)"
                placeholderTextColor={C.textSecondary}
                value={destination}
                onChangeText={setDestination}
                returnKeyType="search"
                onSubmitEditing={handleSearch}
                autoCapitalize="words"
              />
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.searchButton,
                { backgroundColor: C.primary, opacity: pressed ? 0.9 : 1 },
              ]}
              onPress={handleSearch}
            >
              <Feather name="search" size={18} color="#fff" />
              <Text style={styles.searchButtonText}>Search Trains</Text>
            </Pressable>
          </View>

          {!searched && (
            <View style={styles.popularSection}>
              <Text style={styles.popularTitle}>Popular Routes</Text>
              <View style={styles.popularChips}>
                {POPULAR_ROUTES.map((r, i) => (
                  <Pressable
                    key={i}
                    style={({ pressed }) => [
                      styles.chip,
                      pressed && { opacity: 0.8 },
                    ]}
                    onPress={() => handlePopular(r.source, r.destination)}
                  >
                    <Text style={styles.chipText}>
                      {r.source} → {r.destination}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            {searched
              ? `Results for ${searchParams.source} → ${searchParams.destination}`
              : "All Trains"}
          </Text>
          {searched && (
            <Pressable onPress={handleClear}>
              <Text style={[styles.clearText, { color: C.primary }]}>Clear</Text>
            </Pressable>
          )}
        </View>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={C.primary} size="large" />
          </View>
        ) : isError ? (
          <View style={styles.center}>
            <Feather name="alert-circle" size={40} color={C.danger} />
            <Text style={[styles.emptyText, { color: C.danger }]}>
              Failed to load trains
            </Text>
          </View>
        ) : trains.length === 0 ? (
          <View style={styles.center}>
            <Feather name="search" size={40} color={C.textSecondary} />
            <Text style={styles.emptyText}>No trains found</Text>
            <Text style={styles.emptySubText}>Try a different route</Text>
          </View>
        ) : (
          <FlatList
            data={trains}
            keyExtractor={(item) => item.trainNumber}
            contentContainerStyle={[
              styles.list,
              { paddingBottom: insets.bottom + 100 },
            ]}
            renderItem={({ item }) => (
              <TrainCard
                train={item}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  router.push({
                    pathname: "/train/[trainNumber]",
                    params: { trainNumber: item.trainNumber },
                  });
                }}
              />
            )}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginBottom: 16,
  },
  searchCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 2,
    ...(Platform.OS === "ios"
      ? {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
        }
      : { elevation: 4 }),
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  swapBtn: {
    position: "absolute",
    right: 16,
    top: "50%",
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.light.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  dividerLine: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 2,
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
    borderRadius: 14,
    paddingVertical: 14,
  },
  searchButtonText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  popularSection: {
    marginTop: 16,
  },
  popularTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  popularChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  listTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    flex: 1,
  },
  clearText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  list: {
    paddingHorizontal: 20,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  emptySubText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
});
