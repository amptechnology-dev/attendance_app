import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

export default function BottomNav() {
  const navigation = useNavigation();
  const route = useRoute();

  const tabs = [
    { label: "Home", icon: "home-outline", route: "AttendanceDashboard" },
    {
      label: "Calendar",
      icon: "calendar-outline",
      route: "AttendanceCalendar",
    },
    { label: "Leaves", icon: "exit-outline", route: "Leaves" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.bottomNav}>
        {tabs.map((tab) => {
          const isActive = route.name === tab.route;

          return (
            <TouchableOpacity
              key={tab.route}
              onPress={() => navigation.navigate(tab.route)}
              style={styles.tabButton}
            >
              <Ionicons
                name={tab.icon}
                size={24}
                color={isActive ? "#007bff" : "#555"}
              />
              <Text
                style={[styles.bottomNavText, isActive && styles.activeText]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#fff",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    backgroundColor: "#fff",
    height: 60,
  },
  tabButton: {
    alignItems: "center",
  },
  bottomNavText: {
    fontSize: 12,
    color: "#555",
  },
  activeText: {
    color: "#007bff",
    fontWeight: "bold",
  },
});
