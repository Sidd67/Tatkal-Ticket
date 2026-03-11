import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Colors from "@/constants/colors";

export type SeatClass = "Sleeper" | "AC3" | "AC2";

interface Option {
  value: SeatClass;
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  selectedBg: string;
  count: number;
}

interface SeatClassSelectorProps {
  selected: SeatClass;
  onChange: (v: SeatClass) => void;
  sleeperCount: number;
  ac3Count: number;
  ac2Count: number;
}

export default function SeatClassSelector({
  selected,
  onChange,
  sleeperCount,
  ac3Count,
  ac2Count,
}: SeatClassSelectorProps) {
  const C = Colors.light;

  const options: Option[] = [
    {
      value: "Sleeper",
      label: "Sleeper",
      shortLabel: "SL",
      color: C.sleeper,
      bg: C.sleeperLight,
      selectedBg: C.sleeper,
      count: sleeperCount,
    },
    {
      value: "AC3",
      label: "AC 3 Tier",
      shortLabel: "3A",
      color: C.ac3,
      bg: C.ac3Light,
      selectedBg: C.ac3,
      count: ac3Count,
    },
    {
      value: "AC2",
      label: "AC 2 Tier",
      shortLabel: "2A",
      color: C.ac2,
      bg: C.ac2Light,
      selectedBg: C.ac2,
      count: ac2Count,
    },
  ];

  return (
    <View style={styles.container}>
      {options.map((opt) => {
        const isSelected = selected === opt.value;
        const isAvailable = opt.count > 0;
        return (
          <Pressable
            key={opt.value}
            style={[
              styles.option,
              isSelected
                ? { backgroundColor: opt.selectedBg }
                : { backgroundColor: opt.bg },
              !isAvailable && styles.disabled,
            ]}
            onPress={() => isAvailable && onChange(opt.value)}
            disabled={!isAvailable}
          >
            <Text
              style={[
                styles.shortLabel,
                { color: isSelected ? "#fff" : opt.color },
              ]}
            >
              {opt.shortLabel}
            </Text>
            <Text
              style={[
                styles.label,
                { color: isSelected ? "#fff" : opt.color },
              ]}
            >
              {opt.label}
            </Text>
            <Text
              style={[
                styles.count,
                { color: isSelected ? "rgba(255,255,255,0.85)" : opt.color },
              ]}
            >
              {isAvailable ? `${opt.count} avail` : "Full"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
  },
  option: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  disabled: {
    opacity: 0.45,
  },
  shortLabel: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  count: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
