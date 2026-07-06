import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/context/AuthContext";

import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";
import TenantHomeScreen from "./src/screens/TenantHomeScreen";
import FavoritesScreen from "./src/screens/FavoritesScreen";
import ListingDetailScreen from "./src/screens/ListingDetailScreen";
import ChatScreen from "./src/screens/ChatScreen";
import ScheduleInspectionScreen from "./src/screens/ScheduleInspectionScreen";
import KycScreen from "./src/screens/KycScreen";
import AddListingScreen from "./src/screens/AddListingScreen";
import LandlordListingsScreen from "./src/screens/LandlordListingsScreen";
import AdminDashboardScreen from "./src/screens/AdminDashboardScreen";
import Admin2FASetupScreen from "./src/screens/Admin2FASetupScreen";
import ProfileScreen from "./src/screens/ProfileScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ headerShown: true, title: "Reset Password" }} />
    </Stack.Navigator>
  );
}

function TenantTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Browse" component={TenantHomeScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function LandlordTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Verification" component={KycScreen} />
      <Tab.Screen name="AddListing" component={AddListingScreen} options={{ title: "Add Listing" }} />
      <Tab.Screen name="MyListings" component={LandlordListingsScreen} options={{ title: "My Listings" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AdminTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function RoleRouter() {
  const { user } = useAuth();
  if (user.role === "LANDLORD") return <LandlordTabs />;
  if (user.role === "ADMIN") return <AdminTabs />;
  return <TenantTabs />;
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: true }}>
      <Stack.Screen name="Root" component={RoleRouter} options={{ headerShown: false }} />
      <Stack.Screen name="ListingDetail" component={ListingDetailScreen} options={{ title: "" }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: "Message" }} />
      <Stack.Screen name="ScheduleInspection" component={ScheduleInspectionScreen} options={{ title: "Schedule a visit" }} />
      <Stack.Screen name="Admin2FASetup" component={Admin2FASetupScreen} options={{ title: "Two-Factor Setup" }} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null; // consider a splash/loading screen here
  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
}
