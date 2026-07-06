import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert } from "react-native";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../theme";

export default function Admin2FASetupScreen() {
  const { refreshUser, user } = useAuth();
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [secret, setSecret] = useState(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function startSetup() {
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/2fa/setup");
      setQrDataUrl(data.qrDataUrl);
      setSecret(data.secret);
    } catch {
      Alert.alert("Couldn't start 2FA setup", "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmSetup() {
    if (code.length !== 6) return Alert.alert("Enter the 6-digit code", "Check your authenticator app.");
    setLoading(true);
    try {
      await api.post("/api/auth/2fa/verify", { code });
      await refreshUser();
      Alert.alert("2FA enabled ✅", "Your admin account now requires a code at every login.");
    } catch {
      Alert.alert("Invalid code", "Please check the code and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (user?.totpEnabled) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Two-factor authentication</Text>
        <View style={styles.enabledBox}>
          <Text style={styles.enabledText}>✅ 2FA is enabled on this admin account.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set up two-factor authentication</Text>
      <Text style={styles.subtitle}>
        Required before this admin account should be trusted to release real payments. Scan the
        QR code with Google Authenticator, Authy, or any TOTP app.
      </Text>

      {!qrDataUrl ? (
        <TouchableOpacity style={styles.button} onPress={startSetup} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Generating..." : "Start 2FA setup"}</Text>
        </TouchableOpacity>
      ) : (
        <>
          <Image source={{ uri: qrDataUrl }} style={styles.qr} />
          <Text style={styles.secretLabel}>Can't scan? Enter manually:</Text>
          <Text style={styles.secret} selectable>{secret}</Text>

          <TextInput
            style={styles.input}
            placeholder="6-digit code from your app"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={setCode}
          />
          <TouchableOpacity style={styles.button} onPress={confirmSetup} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? "Verifying..." : "Confirm & enable 2FA"}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 20 },
  title: { fontSize: 18, fontWeight: "800", color: COLORS.navy, marginBottom: 6 },
  subtitle: { fontSize: 13, color: COLORS.slate, marginBottom: 20, lineHeight: 18 },
  button: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 15, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  qr: { width: 220, height: 220, alignSelf: "center", marginBottom: 12 },
  secretLabel: { fontSize: 12, color: COLORS.slate, textAlign: "center" },
  secret: { fontSize: 13, textAlign: "center", fontWeight: "700", marginBottom: 16, color: COLORS.navy, letterSpacing: 1 },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, marginBottom: 12, textAlign: "center", fontSize: 18, letterSpacing: 4 },
  enabledBox: { backgroundColor: COLORS.greenSoft, borderRadius: 12, padding: 16 },
  enabledText: { color: COLORS.green, fontWeight: "700" },
});
