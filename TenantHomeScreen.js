import { useState, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../theme";

export default function KycScreen({ navigation }) {
  const { refreshUser, user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [selfieUri, setSelfieUri] = useState(null);
  const [selfieBase64, setSelfieBase64] = useState(null);
  const [bvn, setBvn] = useState("");
  const [nin, setNin] = useState("");
  const [checkingBvn, setCheckingBvn] = useState(false);
  const [checkingNin, setCheckingNin] = useState(false);

  async function captureSelfie() {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.6 });
    setSelfieUri(photo.uri);
    setSelfieBase64(photo.base64);
  }

  async function verifyBvn() {
    if (!/^\d{11}$/.test(bvn)) return Alert.alert("Invalid BVN", "BVN must be exactly 11 digits.");
    if (!selfieBase64) return Alert.alert("Selfie required", "Capture your live selfie first.");
    setCheckingBvn(true);
    try {
      const { data } = await api.post("/api/kyc/verify-bvn", { bvn, selfieBase64 });
      Alert.alert(data.passed ? "BVN verified ✅" : "Needs review", data.passed ? "Face match confirmed." : "Your details were sent for manual admin review.");
      await refreshUser();
    } catch (err) {
      Alert.alert("Verification failed", err?.response?.data?.error || "Please try again.");
    } finally {
      setCheckingBvn(false);
    }
  }

  async function verifyNin() {
    if (!/^\d{11}$/.test(nin)) return Alert.alert("Invalid NIN", "NIN must be exactly 11 digits.");
    if (!selfieBase64) return Alert.alert("Selfie required", "Capture your live selfie first.");
    setCheckingNin(true);
    try {
      const { data } = await api.post("/api/kyc/verify-nin", { nin, selfieBase64 });
      Alert.alert(data.passed ? "NIN verified ✅" : "Needs review", data.passed ? "Face match confirmed." : "Your details were sent for manual admin review.");
      await refreshUser();
    } catch (err) {
      Alert.alert("Verification failed", err?.response?.data?.error || "Please try again.");
    } finally {
      setCheckingNin(false);
    }
  }

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.subtitle}>We need camera access for live selfie verification — this can't be skipped or replaced with a gallery photo.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant camera access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Identity Verification</Text>
      <Text style={styles.subtitle}>Required before you can list any property. Status: {user?.kycStatus}</Text>

      <View style={styles.cameraBox}>
        {selfieUri ? (
          <>
            <Image source={{ uri: selfieUri }} style={styles.preview} />
            <TouchableOpacity style={styles.retakeBtn} onPress={() => { setSelfieUri(null); setSelfieBase64(null); }}>
              <Text style={styles.retakeBtnText}>Retake</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <CameraView ref={cameraRef} style={styles.preview} facing="front" />
            <TouchableOpacity style={styles.captureBtn} onPress={captureSelfie}>
              <Text style={styles.buttonText}>Capture selfie</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <TextInput style={styles.input} placeholder="11-digit BVN" keyboardType="numeric" maxLength={11} value={bvn} onChangeText={setBvn} editable={!user?.bvnVerified} />
      <TouchableOpacity style={[styles.button, user?.bvnVerified && styles.buttonDone]} onPress={verifyBvn} disabled={checkingBvn || user?.bvnVerified}>
        <Text style={styles.buttonText}>{user?.bvnVerified ? "BVN Verified ✓" : checkingBvn ? "Checking..." : "Verify BVN"}</Text>
      </TouchableOpacity>

      <TextInput style={styles.input} placeholder="11-digit NIN" keyboardType="numeric" maxLength={11} value={nin} onChangeText={setNin} editable={!user?.ninVerified} />
      <TouchableOpacity style={[styles.button, user?.ninVerified && styles.buttonDone]} onPress={verifyNin} disabled={checkingNin || user?.ninVerified}>
        <Text style={styles.buttonText}>{user?.ninVerified ? "NIN Verified ✓" : checkingNin ? "Checking..." : "Verify NIN"}</Text>
      </TouchableOpacity>

      {user?.kycStatus === "VERIFIED" && (
        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.navigate("AddListing")}>
          <Text style={styles.buttonText}>Continue to add a listing →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 20 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.navy, marginBottom: 4 },
  subtitle: { fontSize: 13, color: COLORS.slate, marginBottom: 16 },
  cameraBox: { marginBottom: 16 },
  preview: { width: "100%", height: 280, borderRadius: 16, backgroundColor: "black" },
  captureBtn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: "center", marginTop: 8 },
  retakeBtn: { backgroundColor: COLORS.slate, borderRadius: 12, padding: 12, alignItems: "center", marginTop: 8 },
  retakeBtnText: { color: "white", fontWeight: "700" },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, marginBottom: 8, fontSize: 15 },
  button: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: "center", marginBottom: 16 },
  buttonDone: { backgroundColor: COLORS.green },
  buttonText: { color: "white", fontWeight: "700" },
  doneBtn: { backgroundColor: COLORS.navy, borderRadius: 12, padding: 16, alignItems: "center", marginTop: 8 },
});
