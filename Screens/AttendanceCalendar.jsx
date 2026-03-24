import React, { useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { Calendar } from "react-native-calendars";
import { useContext } from "react";
import { AuthContext } from "../Components/AuthContext";
import Loader from "../Components/Loader";
import { StatusBar } from "expo-status-bar";

const AttendanceCalendar = () => {
  const { fetchWithAuth } = useContext(AuthContext);
  const [markedDates, setMarkedDates] = useState({});
  const [summary, setSummary] = useState({
    "full-day": 0,
    "half-day": 0,
    absent: 0,
    "week-off": 0,
    unpaid: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  function getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
  }

  const statusStyles = {
    "full-day": { backgroundColor: "#4caf50" },
    "half-day": { backgroundColor: "#ff9800" },
    absent: {
      backgroundColor: "#fff",
      borderWidth: 2,
      borderColor: "#f44336",
    },
    unpaid: {
      backgroundColor: "#fff",
      borderWidth: 2,
      borderColor: "#f44336",
    },
    "week-off": { backgroundColor: "#e0e0e0" },
  };

  const formatDate = (isoDate) => {
    const date = new Date(isoDate);
    return date.toISOString().split("T")[0];
  };

  const fetchAttendance = async (month) => {
    try {
      setLoading(true);
      const response = await fetchWithAuth(
        "https://attendance-backend.amptechnology.in/api/staff/attendance",
        { method: "GET" }
      );
      if (!response.ok) throw new Error("Failed to fetch attendance");
      const respData = await response.json();
      const data = respData.data || [];
      const [targetYear, targetMonth] = month.split("-").map(Number);

      const filtered = data.filter((entry) => {
        const date = new Date(entry.date);
        return (
          date.getFullYear() === targetYear &&
          date.getMonth() + 1 === targetMonth
        );
      });

      const newMarkedDates = {};
      const counts = {
        "full-day": 0,
        "half-day": 0,
        absent: 0,
        "week-off": 0,
        unpaid: 0,
      };

      filtered.forEach((entry) => {
        const date = formatDate(entry.date);
        const status = entry.status;

        if (status in counts) {
          counts[status]++;
        }

        newMarkedDates[date] = {
          customStyles: {
            container: {
              ...statusStyles[status],
              borderRadius: 5,
            },
            text: {
              color:
                status === "absent" || status === "unpaid" ? "#f44336" : "grey",
              fontWeight: "bold",
            },
          },
        };
      });

      setMarkedDates(newMarkedDates);
      setSummary(counts);
    } catch (error) {
      console.error("Error fetching attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchAttendance(selectedMonth);
    }, [selectedMonth])
  );

  const handleMonthChange = (monthObj) => {
    const selected = `${monthObj.year}-${String(monthObj.month).padStart(
      2,
      "0"
    )}`;
    console.log("Selected month:", selected);
    setSelectedMonth(selected);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#fdbf00" />
      <View style={styles.header}>
        <Text style={styles.headerText}>Calendar</Text>
      </View>
      {loading ? (
        <Loader />
      ) : (
        <>
          <View style={{ padding: 10 }}>
            <Calendar
              key={selectedMonth}
              markingType={"custom"}
              current={`${selectedMonth}-01`}
              markedDates={markedDates}
              onMonthChange={handleMonthChange}
              style={{ borderRadius: 20, borderColor: "#ddd", borderWidth: 1 }}
              theme={{
                calendarBackground: "#ececec44",
                todayTextColor: "#0051ffff",
                dayTextColor: "#000000ff",
                arrowColor: "black",
                textDayFontSize: 14,
                textDayHeaderFontSize: 16,
                monthTextColor: "#000000ff",
                textMonthFontSize: 18,
              }}
            />
          </View>
          <View style={styles.summaryContainer}>
            <View style={[styles.summaryCard, { backgroundColor: "#4caf50" }]}>
              <Text style={styles.summaryText}>Full</Text>
              <Text style={styles.summaryCount}>{summary["full-day"]}</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: "#ff9800" }]}>
              <Text style={styles.summaryText}>Half</Text>
              <Text style={styles.summaryCount}>{summary["half-day"]}</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: "#f44336" }]}>
              <Text style={styles.summaryText}>Absent</Text>
              <Text style={styles.summaryCount}>{summary["absent"]}</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: "#9e9e9e" }]}>
              <Text style={styles.summaryText}>WeekOff</Text>
              <Text style={styles.summaryCount}>{summary["week-off"]}</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: "#f44336" }]}>
              <Text style={styles.summaryText}>Unpaid</Text>
              <Text style={styles.summaryCount}>{summary["unpaid"]}</Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryContainer: {
    padding: 10,
    marginTop: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  summaryCard: {
    width: "48%",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  summaryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  summaryCount: {
    color: "#fff",
    fontSize: 18,
    marginTop: 5,
    fontWeight: "bold",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    paddingTop: 40,
    backgroundColor: "#fdbf00",
    elevation: 2,
  },
  headerText: { fontSize: 20, fontWeight: "bold", color: "#fff" },
});

export default AttendanceCalendar;
