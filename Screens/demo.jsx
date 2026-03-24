import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Button,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import axios from "axios";

const API_URL = "https://attendance-backend.amptechnology.in/api/leave/new";
const FETCH_API_URL =
  "https://attendance-backend.amptechnology.in/api/leave/get/staff";
const leaveTypes = ["sick", "casual"];

const LeavePage = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [dateFrom, setDateFrom] = useState(new Date());
  const [dateTo, setDateTo] = useState(new Date());
  const [leaveReason, setLeaveReason] = useState("");
  const [selectedLeaveType, setSelectedLeaveType] = useState(leaveTypes[0]);
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDateField, setSelectedDateField] = useState(null);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await axios.get(FETCH_API_URL);
      setLeaveHistory(response.data?.data || []);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch leave history");
    } finally {
      setLoading(false);
    }
  };

  const openDatePicker = (field) => {
    setSelectedDateField(field);
    setShowDatePicker(true);
  };

  const handleDateChange = (event, selectedDate) => {
    if (selectedDate) {
      if (selectedDateField === "from") setDateFrom(selectedDate);
      else setDateTo(selectedDate);
    }
    setShowDatePicker(false);
  };

  const handleImagePick = async () => {
    Alert.alert("Upload Files", "Choose an option", [
      {
        text: "Take Photo",
        onPress: async () => {
          const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
          });
          if (!result.canceled) {
            setFiles((prev) => [
              ...prev,
              { type: "image", uri: result.assets[0].uri },
            ]);
          }
        },
      },
      {
        text: "Choose from Gallery",
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 1,
          });
          if (!result.canceled) {
            const selectedFiles = result.assets.map((asset) => ({
              type: "image",
              uri: asset.uri,
            }));
            setFiles((prev) => [...prev, ...selectedFiles]);
          }
        },
      },
      {
        text: "Choose PDF",
        onPress: async () => {
          const result = await DocumentPicker.getDocumentAsync({
            type: "application/pdf",
          });
          if (result.assets) {
            setFiles((prev) => [
              ...prev,
              { type: "pdf", uri: result.uri, name: result.name },
            ]);
          }
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const applyLeave = async () => {
    const leaveData = {
      dateFrom: dateFrom.toISOString().split("T")[0],
      dateTo: dateTo.toISOString().split("T")[0],
      reason: leaveReason,
      type: selectedLeaveType,
      files,
    };

    setLoading(true);
    try {
      await axios.post(API_URL, leaveData);
      setModalVisible(false);
      setLeaveReason("");
      setDateFrom(new Date());
      setDateTo(new Date());
      setFiles([]);
      fetchLeaves();
    } catch (error) {
      Alert.alert("Error", "Failed to apply leave");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Leave Details</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Ionicons name="add-circle-outline" size={30} color="#fdbf00" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <FlatList
          data={leaveHistory}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text>
                📅 {item.dateFrom} - {item.dateTo}
              </Text>
              <Text>📝 {item.reason}</Text>
              <Text>📋 {item.type}</Text>
              <Text>📌 {item.status}</Text>
            </View>
          )}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Apply for Leave</Text>

            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => openDatePicker("from")}
            >
              <Text>From: {dateFrom.toDateString()}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => openDatePicker("to")}
            >
              <Text>To: {dateTo.toDateString()}</Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={selectedDateField === "from" ? dateFrom : dateTo}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            )}
            <View style={styles.dropdown}>
              {leaveTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.dropdownItem,
                    selectedLeaveType === type && styles.selectedDropdownItem,
                  ]}
                  onPress={() => setSelectedLeaveType(type)}
                >
                  <Text>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter reason"
              value={leaveReason}
              onChangeText={setLeaveReason}
            />

            <Button title="Upload Documents" onPress={handleImagePick} />
            {files.length > 0 &&
              files.map((file, index) => (
                <Text key={index}>
                  {file.type === "image" ? "🖼️ Image" : "📄 PDF"}
                </Text>
              ))}

            <View style={styles.buttonContainer}>
              <Button title="Submit" onPress={applyLeave} />
              <Button
                title="Cancel"
                color="red"
                onPress={() => setModalVisible(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default LeavePage;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    backgroundColor: "#fff",
  },
  headerText: { fontSize: 20, fontWeight: "bold" },
  card: { backgroundColor: "#fff", padding: 15, borderRadius: 10, margin: 10 },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
  },
  datePicker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    width: "100%",
    marginBottom: 10,
  },
  dropdown: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    marginBottom: 10,
    paddingVertical: 5,
  },
  dropdownItem: {
    padding: 10,
    alignItems: "center",
    fontSize: 16,
  },
  selectedDropdownItem: {
    backgroundColor: "#007bff",
    color: "white",
  },
  input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 5 },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 20,
  },
});

import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import SplashScreen from "./Screens/SplashScreen";
import LoginScreen from "./Screens/LoginScreen";
import AttendanceDashboard from "./Screens/AttendanceDashboard";
import UserProfile from "./Screens/UserProfile";
import Leaves from "./Screens/Leaves";
import AttendanceCalendar from "./Screens/AttendanceCalendar";
const Stack = createStackNavigator();
function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SplashScreen" component={SplashScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen
        name="AttendanceDashboard"
        component={AttendanceDashboard}
      />
      <Stack.Screen name="UserProfile" component={UserProfile} />
      <Stack.Screen name="Leaves" component={Leaves} />
      <Stack.Screen name="AttendanceCalendar" component={AttendanceCalendar} />
    </Stack.Navigator>
  );
}
export default function App() {
  return (
    <NavigationContainer>
      <AuthNavigator />
    </NavigationContainer>
  );
}
