import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Image } from "react-native";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { api } from "../api/client";
import { COLORS } from "../theme";

export default function AddListingScreen({ navigation }) {
  const [form, setForm] = useState({ title: "", location: "", price: "", beds: "", baths: "", type: "Flat", desc: "" });
  const [geo, setGeo] = useState(null); // { lat, lng }
  const [geoStatus, setGeoStatus] = useState("idle");
  const [photos, setPhotos] = useState([]); // { uri, base64 }
  const [publishing, setPublishing] = useState(false);

  async function captureLocation() {
    setGeoStatus("checking");
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setGeoStatus("denied");
      return Alert.alert("Location required", "We need your live location to confirm you're actually at the property.");
    }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    setGeoStatus("captured");
  }

  async function pickPhotos() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 10 - photos.length,
      quality: 0.6,
      base64: true,
    });
    if (!result.canceled) {
      setPhotos([...photos, ...result.assets.map((a) => ({ uri: a.uri, base64: a.base64 }))]);
    }
  }

  async function publish() {
    if (!form.title || !form.location || !form.price) return Alert.alert("Missing info", "Title, location and price are required.");
    if (geoStatus !== "captured") return Alert.alert("Location required", "Tap 'Verify my location' before publishing.");

    setPublishing(true);
    try {
      const { data } = await api.post("/api/listings", {
        ...form,
        price: Number(form.price),
        beds: Number(form.beds) || 1,
        baths: Number(form.baths) || 1,
        deviceLat: geo.lat,
        deviceLng: geo.lng,
      });

      if (photos.length) {
        await api.post(`/api/listings/${data.listing.id}/photos`, { photosBase64: photos.map((p) => p.base64) });
      }

      Alert.alert("Published!", `Verification status: ${data.listing.verification}`);
      navigation.goBack();
    } catch (err) {
      Alert.alert("Couldn't publish", err?.response?.data?.error || "Please try again.");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>New listing</Text>

      <TextInput style={styles.input} placeholder="Title (e.g. 2 Bedroom Flat)" value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} />
      <TextInput style={styles.input} placeholder="Location (e.g. Maitama, Abuja)" value={form.location} onChangeText={(v) => setForm({ ...form, location: v })} />
      <TextInput style={styles.input} placeholder="Price per year (₦)" keyboardType="numeric" value={form.price} onChangeText={(v) => setForm({ ...form, price: v })} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Bedrooms" keyboardType="numeric" value={form.beds} onChangeText={(v) => setForm({ ...form, beds: v })} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Bathrooms" keyboardType="numeric" value={form.baths} onChangeText={(v) => setForm({ ...form, baths: v })} />
      </View>
      <TextInput style={[styles.input, { height: 80 }]} placeholder="Description" multiline value={form.desc} onChangeText={(v) => setForm({ ...form, desc: v })} />

      <TouchableOpacity style={styles.photoPicker} onPress={pickPhotos}>
        <Text style={styles.photoPickerText}>+ Add photos ({photos.length}/10)</Text>
      </TouchableOpacity>
      <ScrollView horizontal style={{ marginBottom: 12 }}>
        {photos.map((p, i) => <Image key={i} source={{ uri: p.uri }} style={styles.photoThumb} />)}
      </ScrollView>

      <View style={[styles.geoBox, geoStatus === "captured" && styles.geoBoxDone]}>
        <Text style={styles.geoText}>
          {geoStatus === "captured" ? `📍 Location captured (${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)})` : "Stand at the property and verify your location"}
        </Text>
        <TouchableOpacity style={styles.geoBtn} onPress={captureLocation}>
          <Text style={styles.geoBtnText}>{geoStatus === "captured" ? "Recapture" : "Verify my location"}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.publishBtn, geoStatus !== "captured" && { opacity: 0.5 }]} onPress={publish} disabled={geoStatus !== "captured" || publishing}>
        <Text style={styles.publishBtnText}>{publishing ? "Publishing..." : "Publish listing"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.navy, marginBottom: 16 },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, marginBottom: 10, fontSize: 15 },
  photoPicker: { borderWidth: 1, borderColor: COLORS.border, borderStyle: "dashed", borderRadius: 12, padding: 14, alignItems: "center", marginBottom: 10 },
  photoPickerText: { color: COLORS.blue, fontWeight: "600" },
  photoThumb: { width: 70, height: 70, borderRadius: 10, marginRight: 8 },
  geoBox: { backgroundColor: "white", borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, marginBottom: 16 },
  geoBoxDone: { backgroundColor: COLORS.greenSoft, borderColor: COLORS.green },
  geoText: { fontSize: 13, color: COLORS.slate, marginBottom: 8 },
  geoBtn: { backgroundColor: COLORS.blue, borderRadius: 10, padding: 10, alignItems: "center" },
  geoBtnText: { color: "white", fontWeight: "700", fontSize: 13 },
  publishBtn: { backgroundColor: COLORS.navy, borderRadius: 14, padding: 16, alignItems: "center" },
  publishBtnText: { color: "white", fontWeight: "700", fontSize: 15 },
});
