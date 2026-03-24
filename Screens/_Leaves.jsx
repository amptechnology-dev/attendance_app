// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   FlatList,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   TextInput,
//   Button,
//   ActivityIndicator,
//   Alert,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
// import axios from "axios";

// const API_URL = "https://attendance-backend.amptechnology.in/api/leave/new";
// const FETCH_API_URL =
//   "https://attendance-backend.amptechnology.in/api/leave/get/staff";
// const leaveTypes = ["sick", "casual"];

// const LeavePage = () => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [dateFrom, setDateFrom] = useState(new Date());
//   const [dateTo, setDateTo] = useState(new Date());
//   const [leaveReason, setLeaveReason] = useState("");
//   const [selectedLeaveType, setSelectedLeaveType] = useState(leaveTypes[0]);
//   const [leaveHistory, setLeaveHistory] = useState([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     fetchLeaves();
//   }, []);

//   // Fetch Leave
//   const fetchLeaves = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(FETCH_API_URL);
//       console.log("Fetched Leaves:", response.data);
//       setLeaveHistory(response.data?.data || []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch leave history");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const showDatePicker = (setDate) => {
//     DateTimePickerAndroid.open({
//       value: new Date(),
//       onChange: (_, selectedDate) => {
//         if (selectedDate) setDate(selectedDate);
//       },
//       mode: "date",
//     });
//   };

//   // Apply Leave
//   const applyLeave = async () => {
//     const leaveData = {
//       dateFrom: dateFrom.toISOString().split("T")[0],
//       dateTo: dateTo.toISOString().split("T")[0],
//       reason: leaveReason,
//       type: selectedLeaveType,
//     };

//     setLoading(true);
//     try {
//       const response = await axios.post(API_URL, leaveData);
//       console.log("Leave Applied Response:", response.data);
//       setModalVisible(false);
//       setLeaveReason("");
//       setDateFrom(new Date());
//       setDateTo(new Date());

//       const newLeave = {
//         _id: response.data._id || Date.now().toString(),
//         dateFrom: leaveData.dateFrom,
//         dateTo: leaveData.dateTo,
//         reason: leaveData.reason,
//         type: leaveData.type,
//       };

//       setLeaveHistory((prev) => [newLeave, ...prev]);
//     } catch (error) {
//       Alert.alert(
//         "Error",
//         error.response?.data?.message || "Failed to apply leave"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerText}>Leave Details</Text>
//         <TouchableOpacity onPress={() => setModalVisible(true)}>
//           <Ionicons name="add-circle-outline" size={30} color="#fdbf00" />
//         </TouchableOpacity>
//       </View>

//       {loading ? (
//         <ActivityIndicator size="large" color="#007bff" />
//       ) : (
//         <FlatList
//           data={leaveHistory}
//           keyExtractor={(item) => item._id}
//           renderItem={({ item }) => (
//             <View style={styles.card}>
//               <Text style={styles.cardText}>
//                 📅 {new Date(item.dateFrom).toDateString()} -{" "}
//                 {new Date(item.dateTo).toDateString()}
//               </Text>
//               <Text style={styles.cardText}>📝 Reason: {item.reason}</Text>
//               <Text style={styles.cardText}>📋 Type: {item.type}</Text>
//             </View>
//           )}
//         />
//       )}

//       {/* Leave Application Modal */}
//       <Modal
//         visible={modalVisible}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={() => setModalVisible(false)}
//       >
//         <View style={styles.modalContainer}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Apply for Leave</Text>

//             <TouchableOpacity
//               style={styles.datePicker}
//               onPress={() => showDatePicker(setDateFrom)}
//             >
//               <Text style={styles.dateText}>
//                 From: {dateFrom.toDateString()}
//               </Text>
//               <Ionicons name="calendar" size={18} color="#48D1CC" />
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.datePicker}
//               onPress={() => showDatePicker(setDateTo)}
//             >
//               <Text style={styles.dateText}>To: {dateTo.toDateString()}</Text>
//               <Ionicons name="calendar" size={18} color="#48D1CC" />
//             </TouchableOpacity>

//             <View style={styles.dropdown}>
//               {leaveTypes.map((type) => (
//                 <TouchableOpacity
//                   key={type}
//                   style={[
//                     styles.dropdownItem,
//                     selectedLeaveType === type && styles.selectedDropdownItem,
//                   ]}
//                   onPress={() => setSelectedLeaveType(type)}
//                 >
//                   <Text>{type}</Text>
//                 </TouchableOpacity>
//               ))}
//             </View>

//             <TextInput
//               style={styles.input}
//               placeholder="Enter reason for leave"
//               value={leaveReason}
//               onChangeText={setLeaveReason}
//             />
//             <View style={styles.buttonContainer}>
//               <Button title="Submit" onPress={applyLeave} />
//               <Button
//                 title="Cancel"
//                 color="red"
//                 onPress={() => setModalVisible(false)}
//               />
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default LeavePage;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f8f9fa" },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     padding: 20,
//     backgroundColor: "#fff",
//     elevation: 2,
//   },
//   headerText: { fontSize: 20, fontWeight: "bold" },
//   card: {
//     backgroundColor: "#fff",
//     padding: 15,
//     borderRadius: 10,
//     margin: 10,
//     elevation: 3,
//   },
//   cardText: { fontSize: 16, marginBottom: 5 },
//   modalContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "rgba(0, 0, 0, 0.5)",
//   },
//   modalContent: {
//     width: "80%",
//     backgroundColor: "#fff",
//     padding: 20,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
//   datePicker: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     padding: 10,
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 5,
//     width: "100%",
//     marginBottom: 10,
//   },
//   dateText: { fontSize: 16 },
//   dropdown: {
//     width: "100%",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 5,
//     marginBottom: 10,
//     paddingVertical: 5,
//   },
//   dropdownItem: {
//     padding: 10,
//     alignItems: "center",
//     fontSize: 16,
//   },
//   selectedDropdownItem: {
//     backgroundColor: "#007bff",
//     color: "white",
//   },
//   input: {
//     width: "100%",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     padding: 10,
//     marginBottom: 10,
//     borderRadius: 5,
//   },
//   buttonContainer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     width: "100%",
//   },
// });

// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   FlatList,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   TextInput,
//   Button,
//   Alert,
//   ActivityIndicator,
//   Linking,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
// import * as ImagePicker from "expo-image-picker";
// import * as DocumentPicker from "expo-document-picker";
// import axios from "axios";

// const API_URL = "https://attendance-backend.amptechnology.in/api/leave/new";
// const FETCH_API_URL =
//   "https://attendance-backend.amptechnology.in/api/leave/get/staff";
// const leaveTypes = ["sick", "casual"];

// const LeavePage = () => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [dateFrom, setDateFrom] = useState(new Date());
//   const [dateTo, setDateTo] = useState(new Date());
//   const [leaveReason, setLeaveReason] = useState("");
//   const [selectedLeaveType, setSelectedLeaveType] = useState(leaveTypes[0]);
//   const [leaveHistory, setLeaveHistory] = useState([]);
//   const [document, setDocument] = useState([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     fetchLeaves();
//   }, []);

//   const fetchLeaves = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(FETCH_API_URL);
//       console.log("Fetched Leaves:", response.data);
//       setLeaveHistory(response.data?.data || []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch leave history");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const showDatePicker = (setDate) => {
//     DateTimePickerAndroid.open({
//       value: new Date(),
//       onChange: (_, selectedDate) => {
//         if (selectedDate) setDate(selectedDate);
//       },
//       mode: "date",
//     });
//   };

//   const handleImagePick = async () => {
//     Alert.alert("Upload Files", "Choose an option", [
//       {
//         text: "Take Photo",
//         onPress: async () => {
//           const permission = await ImagePicker.requestCameraPermissionsAsync();
//           if (!permission.granted) {
//             Alert.alert(
//               "Permission Denied",
//               "You need to grant camera access."
//             );
//             return;
//           }

//           const result = await ImagePicker.launchCameraAsync({
//             mediaTypes: ImagePicker.MediaTypeOptions.Images,
//             quality: 1,
//           });

//           if (!result.canceled) {
//             setDocument((prev) => [
//               ...prev,
//               { type: "image", uri: result.assets[0].uri },
//             ]);
//             Alert.alert("Photo Captured", "Photo added successfully.");
//           }
//         },
//       },
//       {
//         text: "Choose from Gallery",
//         onPress: async () => {
//           const permission =
//             await ImagePicker.requestMediaLibraryPermissionsAsync();
//           if (!permission.granted) {
//             Alert.alert(
//               "Permission Denied",
//               "You need to grant gallery access."
//             );
//             return;
//           }

//           const result = await ImagePicker.launchImageLibraryAsync({
//             mediaTypes: ImagePicker.MediaTypeOptions.Images,
//             allowsMultipleSelection: true,
//             quality: 1,
//           });

//           if (!result.canceled) {
//             const selectedFiles = result.assets.map((asset) => ({
//               type: "image",
//               uri: asset.uri,
//             }));
//             setDocument((prev) => [...prev, ...selectedFiles]);
//             Alert.alert(
//               "Images Added",
//               `${selectedFiles.length} images added.`
//             );
//           }
//         },
//       },
//       {
//         text: "Choose PDF",
//         onPress: async () => {
//           const result = await DocumentPicker.getDocumentAsync({
//             type: "application/pdf",
//             copyToCacheDirectory: true,
//             multiple: false,
//           });

//           if (result.assets) {
//             setDocument((prev) => [
//               ...prev,
//               { type: "pdf", uri: result.uri, name: result.name },
//             ]);
//             Alert.alert("PDF Added", "PDF added successfully.");
//           }
//         },
//       },
//       { text: "Cancel", style: "cancel" },
//     ]);
//   };

//   const applyLeave = async () => {
//     const formData = new FormData();
//     formData.append("dateFrom", dateFrom.toISOString().split("T")[0]);
//     formData.append("dateTo", dateTo.toISOString().split("T")[0]);
//     formData.append("reason", leaveReason);
//     formData.append("type", selectedLeaveType);

//     // Append files if they exist
//     document.forEach((file, index) => {
//       formData.append(`document_${index}`, {
//         uri: file.uri,
//         type: file.type === "image" ? "image/jpeg" : "application/pdf",
//         name:
//           file.name || `file_${index}.${file.type === "image" ? "jpg" : "pdf"}`,
//       });
//     });

//     setLoading(true);
//     try {
//       const response = await axios.post(API_URL, formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       console.log("Leave Applied Response:", response.data);

//       setModalVisible(false);
//       setLeaveReason("");
//       setDateFrom(new Date());
//       setDateTo(new Date());
//       setDocument([]);
//       fetchLeaves();

//       setLeaveHistory((prev) => [
//         {
//           _id: response.data._id || Date.now().toString(),
//           dateFrom: dateFrom.toISOString().split("T")[0],
//           dateTo: dateTo.toISOString().split("T")[0],
//           reason: leaveReason,
//           type: selectedLeaveType,
//           status: "applied",
//           document,
//         },
//         ...prev,
//       ]);
//     } catch (error) {
//       Alert.alert(
//         "Error",
//         error.response?.data?.message || "Failed to apply leave"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerText}>Leave Details</Text>
//         <TouchableOpacity onPress={() => setModalVisible(true)}>
//           <Ionicons name="add-circle-outline" size={30} color="#fdbf00" />
//         </TouchableOpacity>
//       </View>

//       {loading ? (
//         <ActivityIndicator size="large" color="#007bff" />
//       ) : (
//         <FlatList
//           data={leaveHistory}
//           keyExtractor={(item) => item._id}
//           renderItem={({ item }) => (
//             <View style={styles.card}>
//               <Text style={styles.cardText}>
//                 📅 {item.dateFrom} - {item.dateTo}
//               </Text>
//               <Text style={styles.cardText}>📝 Reason: {item.reason}</Text>
//               <Text style={styles.cardText}>📋 Type: {item.type}</Text>
//               <Text style={styles.cardText}>📌 Status: {item.status}</Text>

//               {item.document?.length > 0 && (
//                 <View>
//                   <Text style={styles.cardText}>📂 Attached Files:</Text>
//                   {item.files.map((file, index) => (
//                     <TouchableOpacity
//                       key={index}
//                       onPress={() => Linking.openURL(file.uri)}
//                     >
//                       <Text style={styles.fileLink}>
//                         {file.type === "image" ? "🖼️ Image" : "📄 PDF"}{" "}
//                         {file.name || `File ${index + 1}`}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}
//             </View>
//           )}
//         />
//       )}

//       <Modal visible={modalVisible} animationType="slide" transparent={true}>
//         <View style={styles.modalContainer}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Apply for Leave</Text>

//             <TouchableOpacity
//               style={styles.datePicker}
//               onPress={() => showDatePicker(setDateFrom)}
//             >
//               <Text style={styles.dateText}>
//                 From: {dateFrom.toDateString()}
//               </Text>
//               <Ionicons name="calendar" size={18} color="#48D1CC" />
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.datePicker}
//               onPress={() => showDatePicker(setDateTo)}
//             >
//               <Text style={styles.dateText}>To: {dateTo.toDateString()}</Text>
//               <Ionicons name="calendar" size={18} color="#48D1CC" />
//             </TouchableOpacity>

//             <View style={styles.dropdown}>
//               {leaveTypes.map((type) => (
//                 <TouchableOpacity
//                   key={type}
//                   style={[
//                     styles.dropdownItem,
//                     selectedLeaveType === type && styles.selectedDropdownItem,
//                   ]}
//                   onPress={() => setSelectedLeaveType(type)}
//                 >
//                   <Text>{type}</Text>
//                 </TouchableOpacity>
//               ))}
//             </View>

//             <TextInput
//               style={styles.input}
//               placeholder="Enter reason for leave"
//               value={leaveReason}
//               onChangeText={setLeaveReason}
//             />

//             <Button title="Upload Documents" onPress={handleImagePick} />

//             {files.length > 0 && (
//               <View style={styles.fileContainer}>
//                 {files.map((file, index) => (
//                   <Text key={index} style={styles.fileText}>
//                     {file.type === "image" ? "🖼️ Image" : "📄 PDF"} -{" "}
//                     {file.name || `File ${index + 1}`}
//                   </Text>
//                 ))}
//               </View>
//             )}

//             <View style={styles.buttonContainer}>
//               <Button title="Submit" onPress={applyLeave} />
//               <Button
//                 title="Cancel"
//                 color="red"
//                 onPress={() => setModalVisible(false)}
//               />
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

//  export default LeavePage;

// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   FlatList,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   TextInput,
//   Button,
//   Alert,
//   ActivityIndicator,
//   Linking,
//   Image,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
// import * as ImagePicker from "expo-image-picker";
// import * as DocumentPicker from "expo-document-picker";
// import axios from "axios";

// const API_URL = "https://attendance-backend.amptechnology.in/api/leave/new";
// const FETCH_API_URL =
//   "https://attendance-backend.amptechnology.in/api/leave/get/staff";
// const leaveTypes = ["sick", "casual"];

// const LeavePage = () => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [dateFrom, setDateFrom] = useState(new Date());
//   const [dateTo, setDateTo] = useState(new Date());
//   const [leaveReason, setLeaveReason] = useState("");
//   const [selectedLeaveType, setSelectedLeaveType] = useState(leaveTypes[0]);
//   const [leaveHistory, setLeaveHistory] = useState([]);
//   const [documents, setDocuments] = useState([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     fetchLeaves();
//   }, []);

//   const fetchLeaves = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(FETCH_API_URL);
//       setLeaveHistory(response.data?.data || []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch leave history");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const showDatePicker = (setDate) => {
//     DateTimePickerAndroid.open({
//       value: new Date(),
//       onChange: (_, selectedDate) => {
//         if (selectedDate) setDate(selectedDate);
//       },
//       mode: "date",
//     });
//   };

//   const handleDocumentPick = async () => {
//     Alert.alert("Upload Files", "Choose an option", [
//       {
//         text: "Take Photo",
//         onPress: async () => {
//           const { status } = await ImagePicker.requestCameraPermissionsAsync();
//           if (status !== "granted") {
//             Alert.alert(
//               "Permission Denied",
//               "You need to grant camera access."
//             );
//             return;
//           }

//           const result = await ImagePicker.launchCameraAsync({
//             mediaTypes: ImagePicker.MediaType.IMAGE,
//             quality: 1,
//             allowsEditing: true,
//           });

//           if (!result.canceled) {
//             setDocuments((prev) => [
//               ...prev,
//               { type: "image", uri: result.assets[0].uri },
//             ]);
//           }
//         },
//       },
//       {
//         text: "Choose from Gallery",
//         onPress: async () => {
//           const { status } =
//             await ImagePicker.requestMediaLibraryPermissionsAsync();
//           if (status !== "granted") {
//             Alert.alert(
//               "Permission Denied",
//               "You need to grant gallery access."
//             );
//             return;
//           }

//           const result = await ImagePicker.launchImageLibraryAsync({
//             mediaTypes: ImagePicker.MediaType.IMAGE,
//             allowsMultipleSelection: true,
//             quality: 1,
//           });

//           if (!result.canceled) {
//             const selectedFiles = result.assets.map((asset) => ({
//               type: "image",
//               uri: asset.uri,
//             }));
//             setDocuments((prev) => [...prev, ...selectedFiles]);
//           }
//         },
//       },
//       { text: "Cancel", style: "cancel" },
//     ]);
//   };

//   const applyLeave = async () => {
//     if (!leaveReason.trim()) {
//       Alert.alert("Validation Error", "Leave reason is required.");
//       return;
//     }

//     const leaveData = {
//       dateFrom: dateFrom.toISOString().split("T")[0],
//       dateTo: dateTo.toISOString().split("T")[0],
//       reason: leaveReason,
//       type: selectedLeaveType,
//       document: documents,
//     };

//     setLoading(true);
//     try {
//       await axios.post(API_URL, leaveData);
//       setModalVisible(false);
//       setLeaveReason("");
//       setDateFrom(new Date());
//       setDateTo(new Date());
//       setDocuments([]);
//       fetchLeaves();
//     } catch (error) {
//       Alert.alert(
//         "Error",
//         error.response?.data?.message || "Failed to apply leave"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerText}>Leave Details</Text>
//         <TouchableOpacity onPress={() => setModalVisible(true)}>
//           <Ionicons name="add-circle-outline" size={30} color="#fdbf00" />
//         </TouchableOpacity>
//       </View>

//       {loading ? (
//         <ActivityIndicator size="large" color="#007bff" />
//       ) : (
//         <FlatList
//           data={leaveHistory}
//           keyExtractor={(item) => item._id}
//           renderItem={({ item }) => (
//             <View style={styles.card}>
//               <Text style={styles.cardText}>
//                 📅 {item.dateFrom} - {item.dateTo}
//               </Text>
//               <Text style={styles.cardText}>📝 Reason: {item.reason}</Text>
//               <Text style={styles.cardText}>📋 Type: {item.type}</Text>

//               {item.document?.length > 0 && (
//                 <View>
//                   <Text style={styles.cardText}>📂 Attached Files:</Text>
//                   {item.document.map((file, index) => (
//                     <TouchableOpacity
//                       key={index}
//                       onPress={() => Linking.openURL(file.uri)}
//                     >
//                       <Text style={styles.fileLink}>
//                         {file.type === "image"}{" "}
//                         {file.name || `File ${index + 1}`}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}
//             </View>
//           )}
//         />
//       )}

//       <Modal
//         visible={modalVisible}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={() => setModalVisible(false)}
//       >
//         <View style={styles.modalContainer}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Apply for Leave</Text>

//             <TouchableOpacity
//               style={styles.datePicker}
//               onPress={() => showDatePicker(setDateFrom)}
//             >
//               <Text style={styles.dateText}>
//                 From: {dateFrom.toDateString()}
//               </Text>
//               <Ionicons name="calendar" size={18} color="#48D1CC" />
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.datePicker}
//               onPress={() => showDatePicker(setDateTo)}
//             >
//               <Text style={styles.dateText}>To: {dateTo.toDateString()}</Text>
//               <Ionicons name="calendar" size={18} color="#48D1CC" />
//             </TouchableOpacity>

//             <View style={styles.dropdown}>
//               {leaveTypes.map((type) => (
//                 <TouchableOpacity
//                   key={type}
//                   style={[
//                     styles.dropdownItem,
//                     selectedLeaveType === type && styles.selectedDropdownItem,
//                   ]}
//                   onPress={() => setSelectedLeaveType(type)}
//                 >
//                   <Text>{type}</Text>
//                 </TouchableOpacity>
//               ))}
//             </View>

//             <TextInput
//               style={styles.input}
//               placeholder="Enter reason for leave"
//               value={leaveReason}
//               onChangeText={setLeaveReason}
//             />
//             <Button title="Upload Document" onPress={handleDocumentPick} />

//             {item.document?.length > 0 && (
//               <View>
//                 <Text style={styles.cardText}>📂 Attached Files:</Text>
//                 {item.document.map((file, index) => (
//                   <TouchableOpacity
//                     key={index}
//                     onPress={() => Linking.openURL(file.uri)}
//                   >
//                     <Text style={styles.fileLink}>
//                       {file.type === "image"} {file.name || `File ${index + 1}`}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             )}
//             <View style={styles.buttonContainer}>
//               <Button title="Submit" onPress={applyLeave} />
//               <Button
//                 title="Cancel"
//                 color="red"
//                 onPress={() => setModalVisible(false)}
//               />
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default LeavePage;

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f8f9fa" },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     padding: 20,
//     backgroundColor: "#fff",
//     elevation: 2,
//   },
//   headerText: { fontSize: 20, fontWeight: "bold" },
//   card: {
//     backgroundColor: "#fff",
//     padding: 15,
//     borderRadius: 10,
//     margin: 10,
//     elevation: 3,
//   },
//   cardText: { fontSize: 16, marginBottom: 5 },
//   modalContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "rgba(0, 0, 0, 0.5)",
//   },
//   modalContent: {
//     width: "80%",
//     backgroundColor: "#fff",
//     padding: 20,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
//   datePicker: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     padding: 10,
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 5,
//     width: "100%",
//     marginBottom: 10,
//   },
//   dateText: { fontSize: 16 },
//   dropdown: {
//     width: "100%",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 5,
//     marginBottom: 10,
//     paddingVertical: 5,
//   },
//   dropdownItem: {
//     padding: 10,
//     alignItems: "center",
//     fontSize: 16,
//   },
//   selectedDropdownItem: {
//     backgroundColor: "#007bff",
//     color: "white",
//   },
//   input: {
//     width: "100%",
//     borderWidth: 1,
//     borderColor: "#ccc",
//     padding: 10,
//     marginBottom: 10,
//     borderRadius: 5,
//   },
//   buttonContainer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     width: "100%",
//     marginTop: 20,
//   },
//   fileLink: { color: "blue", textDecorationLine: "underline", marginTop: 5 },
// });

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
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import BottomNav from "./BottomNav";

const API_URL =
  "https://attendance-backend.amptechnology.in/api/leave/new/staff";
const FETCH_API_URL =
  "https://attendance-backend.amptechnology.in/api/leave/get/staff";

// const leaveTypes = ["Casual", "Sick ", "Maternity ", "Paternity "];
const leaveTypes = ["sick", "casual"];

const LeavePage = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [dateFrom, setDateFrom] = useState(new Date());
  const [dateTo, setDateTo] = useState(new Date());
  const [leaveReason, setLeaveReason] = useState("");
  const [selectedLeaveType, setSelectedLeaveType] = useState(leaveTypes[0]);
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await axios.get(FETCH_API_URL);
      // console.log("Leave Data:", response.data);
      setLeaveHistory(response.data?.data || []);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch leave history");
    } finally {
      setLoading(false);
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
      Alert.alert("Permission Denied", "You need to grant gallery access.");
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
      Alert.alert("Validation Error", "Leave reason is required.");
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
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to apply leave"
      );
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Leave Details</Text>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => setModalVisible(true)}
        >
          {/* <Ionicons name="add-circle-outline" size={30} color="#fff" /> */}
          <Text style={styles.applyButtonText}>Apply</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <FlatList
          data={leaveHistory}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const BASE_URL = "https://attendance-backend.amptechnology.in/";
            const imageUrl = item.document
              ? `${BASE_URL}${item.document}`.replace("public/", "")
              : null;

            return (
              <View style={styles.card}>
                <Text style={styles.cardText}>
                  📅 {formatDate(item.dateFrom)} - {formatDate(item.dateTo)}
                </Text>
                <Text style={styles.cardText}>📝 Reason: {item.reason}</Text>
                <Text style={styles.cardText}>📋 Type: {item.type}</Text>
                {imageUrl && (
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.uploadedImage}
                  />
                )}
              </View>
            );
          }}
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Apply for Leave</Text>

            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => showDatePicker(setDateFrom)}
            >
              <Ionicons name="calendar-outline" size={22} color="#007bff" />
              <Text style={styles.dateText}>
                From: {dateFrom.toDateString()}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => showDatePicker(setDateTo)}
            >
              <Ionicons name="calendar-outline" size={22} color="#007bff" />
              <Text style={styles.dateText}>To: {dateTo.toDateString()}</Text>
            </TouchableOpacity>

            <View style={styles.dropdownContainer}>
              {leaveTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.dropdownItem,
                    selectedLeaveType === type && styles.selectedDropdownItem,
                  ]}
                  onPress={() => setSelectedLeaveType(type)}
                >
                  <Text
                    style={
                      selectedLeaveType === type
                        ? styles.selectedText
                        : styles.dropdownText
                    }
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
                style={styles.submitButton}
                onPress={applyLeave}
              >
                <Text style={styles.buttonText}>Submit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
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
    padding: 20,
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
    backgroundColor: "#007bff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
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
    width: "85%",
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
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  dropdownItem: {
    padding: 12,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  selectedDropdownItem: {
    backgroundColor: "#007bff",
  },
  dropdownText: { fontSize: 16 },
  selectedText: {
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
    backgroundColor: "#fdbf00",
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
    backgroundColor: "#007bff",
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
});
