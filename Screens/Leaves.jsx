import React, { useContext, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Button,
  ActivityIndicator,
  Linking,
  Image,
} from "react-native";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { StatusBar } from "expo-status-bar";
import Loader from "../Components/Loader";
import { AuthContext } from "../Components/AuthContext";

const API_URL =
  "https://attendance-backend.amptechnology.in/api/leave/new/staff";
const FETCH_API_URL =
  "https://attendance-backend.amptechnology.in/api/leave/get/staff";
const DELETE_API_URL =
  "https://attendance-backend.amptechnology.in/api/leave/delete/staff";

// const leaveTypes = ["Casual", "Sick ", "Maternity ", "Paternity "];
const leaveTypes = ["sick", "casual"];

const LeavePage = () => {
  const { fetchWithAuth } = useContext(AuthContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [dateFrom, setDateFrom] = useState(new Date());
  const [dateTo, setDateTo] = useState(new Date());
  const [leaveReason, setLeaveReason] = useState("");
  const [selectedLeaveType, setSelectedLeaveType] = useState(leaveTypes[0]);
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmWithdrawVisible, setConfirmWithdrawVisible] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [docModalVisible, setDocModalVisible] = useState(false);
  const [docModalImage, setDocModalImage] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      fetchLeaves();
    }, [])
  );

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await fetchWithAuth(`${FETCH_API_URL}`, {
        method: "GET",
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch leave: ${response.status}`);
      }
      const result = await response.json();
      const data = result?.data || [];
      // const response = await axios.get(FETCH_API_URL);
      console.log("Leave Data:", data);
      setLeaveHistory(data);
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message || "Failed to fetch leave history";
      Toast.show({
        type: "error",
        text1: "Error",
        text2: serverMsg,
      });
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async (leaveId) => {
    setConfirmWithdrawVisible(false);
    setLoading(true);
    try {
      const response = await fetchWithAuth(`${DELETE_API_URL}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leaveId })
      });
      if (!response.ok) {
        const errors = await response.json()
        console.log(errors)
        return Toast.show({
          type: "error",
          text1: "Error",
          text2: errors.message,
        });
      }
      Toast.show({
        type: "success",
        text1: "Leave Withdrawn",
        text2: "Leave request withdrawn successfully.",
      });
      fetchLeaves();
    } catch (error) {
      console.log(error)
      const serverMsg =
        error?.response?.data?.message || "Failed to withdraw leave";
      Toast.show({
        type: "error",
        text1: "Error",
        text2: serverMsg,
      });
    } finally {
      setLoading(false);
      setSelectedLeaveId(null);
    }
  };

  const showDatePicker = (setDate) => {
    DateTimePickerAndroid.open({
      value: new Date(),
      onChange: (_, selectedDate) => {
        if (selectedDate) setDate(selectedDate);
      },
      mode: "date",
    });
  };

  const handleImagePick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Toast.show({
        type: "error",
        text1: "Permission Denied",
        text2: "You need to grant gallery access.",
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      const selectedImage = {
        type: "image",
        uri: result.assets[0].uri,
      };
      setDocuments([selectedImage]);
    }
  };
  const applyLeave = async () => {
    if (!leaveReason.trim()) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Leave reason is required.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("dateFrom", dateFrom.toISOString().split("T")[0]);
    formData.append("dateTo", dateTo.toISOString().split("T")[0]);
    formData.append("reason", leaveReason);
    formData.append("type", selectedLeaveType);

    if (documents.length > 0) {
      const documentUri = documents[0].uri;
      const fileName = documentUri.split("/").pop();
      const fileType = fileName.split(".").pop();

      formData.append("document", {
        uri: documentUri,
        name: fileName,
        type: `image/${fileType}`,
      });
    }

    setLoading(true);
    try {
      await axios.post(API_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "application/json",
        },
      });

      setModalVisible(false);
      setLeaveReason("");
      setDateFrom(new Date());
      setDateTo(new Date());
      setDocuments([]);
      fetchLeaves();
    } catch (error) {
      console.log("Error response:", error.response?.data);
      const serverMsg =
        error.response?.data?.message || "Failed to apply leave";
      Toast.show({
        type: "error",
        text1: "Error",
        text2: serverMsg,
      });
    } finally {
      setLoading(false);
    }
  };
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setLeaveReason("");
    setDateFrom(new Date());
    setDateTo(new Date());
    setDocuments([]);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#fdbf00" />
      <View style={styles.header}>
        <Text style={styles.headerText}>Leave Details</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.applyButton}
          onPress={() => setModalVisible(true)}
        >
          {/* <Ionicons name="add-circle-outline" size={30} color="#fff" /> */}
          <Text style={styles.applyButtonText}>Apply</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Loader />
      ) : (
        <FlatList
          data={leaveHistory}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {


            return (
              <View style={styles.card}>
                <Text style={styles.cardText}>
                  📅 {formatDate(item.dateFrom)} - {formatDate(item.dateTo)}
                </Text>
                <Text style={styles.cardText}>📝 Reason: {item.reason}</Text>
                <Text style={styles.cardText}>📋 Type: {item.type}</Text>
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center', gap: 10, marginTop: 10 }}>
                  {item.document && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.cardbuttons, { backgroundColor: '#000000d2' }]}
                      onPress={() => {
                        setDocModalImage(item.document);
                        setDocModalVisible(true);
                      }}
                    >
                      <Text style={styles.cardbtntext}>View Docs</Text>
                    </TouchableOpacity>
                  )}

                  {item.status === 'applied' && item.type !== 'holidayLeave' && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.cardbuttons, { backgroundColor: '#fa0000e0' }]}
                      onPress={() => {
                        setSelectedLeaveId(item._id);
                        setConfirmWithdrawVisible(true);
                      }}
                    >
                      <Text style={styles.cardbtntext}>Withdraw</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
      {/* Document Modal */}
      <Modal
        visible={docModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setDocModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { alignItems: 'center' }]}>
            <Text style={styles.modalTitle}>Document</Text>
            {docModalImage && (
              <Image
                source={{ uri: docModalImage }}
                style={{ width: 250, height: 300, borderRadius: 10, marginBottom: 15 }}
                resizeMode="contain"
              />
            )}
            <TouchableOpacity
              style={[styles.cancelButton, { width: '60%' }]}
              onPress={() => setDocModalVisible(false)}
            >
              <Text style={styles.buttonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Withdraw Confirmation Modal */}
      <Modal
        visible={confirmWithdrawVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setConfirmWithdrawVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Withdraw</Text>
            <Text style={{ marginBottom: 20, fontSize: 16, textAlign: 'center' }}>
              Are you sure you want to withdraw this leave request?
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.submitButton}
                onPress={() => handleDelete(selectedLeaveId)}
              >
                <Text style={styles.buttonText}>Yes, Withdraw</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.cancelButton}
                onPress={() => setConfirmWithdrawVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => handleCloseModal()}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Apply for Leave</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.datePicker}
              onPress={() => showDatePicker(setDateFrom)}
            >
              <Ionicons name="calendar-outline" size={22} color="#007bff" />
              <Text style={styles.dateText}>
                From: {dateFrom.toDateString()}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.datePicker}
              onPress={() => showDatePicker(setDateTo)}
            >
              <Ionicons name="calendar-outline" size={22} color="#007bff" />
              <Text style={styles.dateText}>To: {dateTo.toDateString()}</Text>
            </TouchableOpacity>

            <View style={styles.dropdownContainer}>
              {leaveTypes.map((type) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  key={type}
                  style={[
                    styles.dropdownItem,
                    selectedLeaveType === type && styles.selectedDropdownItem,
                  ]}
                  onPress={() => setSelectedLeaveType(type)}
                >
                  <Text
                    style={[
                      selectedLeaveType === type
                        ? styles.selectedText
                        : styles.dropdownText,
                      { textTransform: "capitalize" },
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Reason Input */}
            <TextInput
              style={styles.input}
              placeholder="Enter reason for leave"
              value={leaveReason}
              onChangeText={setLeaveReason}
              multiline
            />

            {/* File Upload */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.uploadButton}
              onPress={handleImagePick}
            >
              <Ionicons name="cloud-upload-outline" size={24} color="#fff" />
              <Text style={styles.uploadText}>Upload Image</Text>
            </TouchableOpacity>

            {documents.length > 0 && (
              <FlatList
                data={documents}
                horizontal
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.uploadedImage}
                  />
                )}
              />
            )}

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.submitButton}
                onPress={applyLeave}
              >
                <Text style={styles.buttonText}>Submit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.cancelButton}
                onPress={handleCloseModal}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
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
    alignItems: "center",
    padding: 12,
    paddingTop: 40,
    backgroundColor: "#fdbf00",
    elevation: 2,
  },
  headerText: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    margin: 10,
    elevation: 3,
  },
  cardText: { fontSize: 16, marginBottom: 5 },
  applyButton: {
    backgroundColor: "#daad19ff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    borderColor: "#0000003d",
    borderWidth: 1,
  },

  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  datePicker: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  dateText: { fontSize: 16, marginLeft: 10 },
  dropdownContainer: {
    width: "100%",
    borderWidth: 1,
    padding: 8,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  dropdownItem: {
    padding: 8,
    alignItems: "center",
    borderColor: "#fdbf00",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 5,
  },
  selectedDropdownItem: {
    backgroundColor: "#fdbe00c0",
    borderRadius: 8,
    textTransform: "capitalize",
  },
  dropdownText: { fontSize: 16, textTransform: "capitalize" },
  selectedText: {
    width: "100%",
    textAlign: "center",
    fontSize: 16,
    color: "#fff",
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3ce54ff",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    marginBottom: 10,
  },
  uploadText: {
    fontSize: 16,
    color: "#fff",
    marginLeft: 8,
    fontWeight: "bold",
  },
  uploadedImage: {
    width: 60,
    height: 60,
    margin: 5,
    borderRadius: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 20,
  },
  submitButton: {
    backgroundColor: "#fdbf00",
    padding: 12,
    borderRadius: 8,
    width: "48%",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "red",
    padding: 12,
    borderRadius: 8,
    width: "48%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  cardbuttons: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    width: '100%',
    padding: 10,
    borderRadius: 12
  },
  cardbtntext: {
    color: '#ffffff',
    fontWeight: '600'
  }
});
