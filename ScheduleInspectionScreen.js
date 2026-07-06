import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { api } from "../api/client";
import { COLORS } from "../theme";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await api.post("/api/auth/forgot-password", { email });
      Alert.alert("Check your email", "If that address is registered, a reset link is on its way.");
      navigation.goBack();
    } catch {
      Alert.alert("Something went wrong", "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reset your password</Text>
      <Text style={styles.subtitle}>Enter the email on your account and we'll send you a reset link.</Text>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Sending..." : "Send reset link"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, justifyContent: "center", padding: 24 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.navy, marginBottom: 8 },
  subtitle: { color: COLORS.slate, marginBottom: 20, fontSize: 13 },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, marginBottom: 12 },
  button: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 15, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
});
