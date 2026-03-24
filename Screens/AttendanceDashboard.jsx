import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
// import axios from "axios";
import { AuthContext } from "../Components/AuthContext";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import moment from "moment";
import BottomNav from "./BottomNav";
import Loader from "../Components/Loader";
import { StatusBar } from "expo-status-bar";

const API_BASE_URL =
  "https://attendance-backend.amptechnology.in/api/staff/attendance";

export default function AttendanceDashboard() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("April");
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const navigation = useNavigation();
  const { fetchWithAuth } = useContext(AuthContext);

  useFocusEffect(
    React.useCallback(() => {
      fetchAttendance();
    }, [selectedMonth])
  );
  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}?month=${selectedMonth}`,
        { method: "GET" }
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch attendance: ${response.status}`);
      }
      const result = await response.json();
      const data = result?.data || [];
      setAttendanceData(data);
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const renderMonthItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => setSelectedMonth(item)}
      style={[
        styles.monthTab,
        selectedMonth === item && styles.selectedMonthTab,
      ]}
    >
      <Text
        style={[
          styles.monthText,
          selectedMonth === item && styles.selectedMonthText,
        ]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderItem = ({ item }) => {
    const formattedDate = moment(item.date).format("DD-MM-YY");
    const punchInTime = item.logs[0]?.entryTime
      ? moment(item.logs[0].entryTime).format("hh:mm A")
      : "-";
    const punchOutTime =
      item.logs.length > 0 && item.logs[item.logs.length - 1]?.exitTime
        ? moment(item.logs[item.logs.length - 1].exitTime).format("hh:mm A")
        : "-";

    return (
      <Animated.View entering={FadeInDown.duration(500)}>
        <View
          style={[
            styles.card,
            item.date === selectedDate && styles.selectedCard,
          ]}
        >
          <View style={styles.row}>
            <View style={styles.column}>
              <Text style={styles.label}>Date</Text>
              <Text
                style={[
                  styles.dateText,
                  item.date === selectedDate && styles.selectedDateText,
                ]}
              >
                {formattedDate}
              </Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.label}>Time In</Text>
              <Text style={styles.value}>{punchInTime}</Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.label}>Time Out</Text>
              <Text style={styles.value}>{punchOutTime}</Text>
            </View>
            <View style={styles.column}>
              <Text style={styles.label}>Status</Text>
              <Text style={[styles.value, { textTransform: "capitalize" }]}>
                {item.status}
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#fdbf00" />
      <View style={styles.header}>
        <Text style={styles.headerText}>My Attendance</Text>
        <TouchableOpacity onPress={() => navigation.navigate("UserProfile")}>
          <Ionicons name="person-circle-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <Loader />
      ) : (
        <FlatList
          data={attendanceData}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          style={styles.list}
          refreshControl={
            <RefreshControl
              enabled={true}
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchAttendance();
              }}
              colors={["#fdbf00"]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fdbf00",
    padding: 12,
    paddingTop: 40,
    color: "#fff",
    elevation: 2,
  },
  headerText: { fontSize: 20, fontWeight: "bold", color: "#fff" },

  monthContainer: {
    marginVertical: 10,
    paddingVertical: 5,
  },
  monthTab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 5,
    backgroundColor: "#f2f2f2",
    borderRadius: 15,
  },
  selectedMonthTab: {
    backgroundColor: "#007bff",
  },
  monthText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  selectedMonthText: {
    color: "#fff",
  },

  list: { paddingHorizontal: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 8,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    borderColor: "#fdbf00",
    borderWidth: 1,
    // elevation: 3,
  },

  selectedCard: {
    backgroundColor: "#fdbf00",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  column: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 4,
  },

  dateText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },

  selectedDateText: {
    color: "#fff",
  },

  label: {
    fontSize: 12,
    color: "#777",
  },

  value: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },

  dayText: { fontSize: 12, color: "#777" },

  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  bottomNavText: {
    fontSize: 12,
    color: "#555",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
});
