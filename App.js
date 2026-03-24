import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import SplashScreen from "./Screens/SplashScreen";
import LoginScreen from "./Screens/LoginScreen";
import AttendanceDashboard from "./Screens/AttendanceDashboard";
import UserProfile from "./Screens/UserProfile";
import Leaves from "./Screens/Leaves";
import AttendanceCalendar from "./Screens/AttendanceCalendar";
import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { AuthProvider } from "./Components/AuthContext";
import Toast from "react-native-toast-message";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#fdbf00",
        tabBarInactiveTintColor: "#757575",
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: "600",
          letterSpacing: 0.5,
        },
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 0,
          elevation: 8,
          height: 60,
        },
        tabBarIcon: ({ color, size, focused }) => {
          if (route.name === "AttendanceDashboard") {
            return (
              <Ionicons
                name="home-outline"
                size={focused ? 28 : 24}
                color={color}
              />
            );
          } else if (route.name === "AttendanceCalendar") {
            return (
              <Ionicons
                name="calendar-outline"
                size={focused ? 26 : 22}
                color={color}
              />
            );
          } else if (route.name === "Leaves") {
            return (
              <Ionicons
                name="exit-outline"
                size={focused ? 28 : 24}
                color={color}
              />
            );
          } else if (route.name === "UserProfile") {
            return (
              <Ionicons
                name="person-circle"
                size={focused ? 28 : 24}
                color={color}
              />
            );
          }
        },
      })}
    >
      <Tab.Screen
        name="AttendanceDashboard"
        component={AttendanceDashboard}
        options={{ tabBarLabel: "Home" }}
      />
      <Tab.Screen
        name="AttendanceCalendar"
        component={AttendanceCalendar}
        options={{ tabBarLabel: "Calendar" }}
      />
      <Tab.Screen
        name="Leaves"
        component={Leaves}
        options={{ tabBarLabel: "Leaves" }}
      />
      {/* <Tab.Screen
        name="UserProfile"
        component={UserProfile}
        options={{ tabBarLabel: "Profile" }}
      /> */}
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor="#fff" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="SplashScreen" component={SplashScreen} />
          <Stack.Screen name="LoginScreen" component={LoginScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="UserProfile" component={UserProfile} />
        </Stack.Navigator>
        <Toast position="bottom" bottomOffset={70} />
      </NavigationContainer>
    </AuthProvider>
  );
}
