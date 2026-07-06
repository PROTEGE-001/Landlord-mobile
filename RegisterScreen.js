import { useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/client";
import { COLORS, naira, VERIFICATION_META } from "../theme";

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/favorites/mine");
      setFavorites(data.favorites);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh every time this tab is focused, since favorites can change from the detail screen
  useFocusEffect(useCallback(() => { fetchFavorites(); }, [fetchFavorites]));

  async function removeFavorite(listingId) {
    await api.delete(`/api/favorites/${listingId}`);
    setFavorites((prev) => prev.filter((f) => f.listingId !== listingId));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Saved apartments</Text>
      <FlatList
        data={favorites}
        keyExtractor={(f) => f.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchFavorites} />}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => {
          const listing = item.listing;
          const meta = VERIFICATION_META[listing.verification] || VERIFICATION_META.UNVERIFIED;
          return (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("ListingDetail", { listingId: listing.id })}>
              {listing.photos?.[0] ? (
                <Image source={{ uri: listing.photos[0] }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbPlaceholder]} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.title} numberOfLines={1}>{listing.title}</Text>
                <Text style={styles.location}>{listing.location}</Text>
                <Text style={styles.price}>{naira(listing.price)}/year</Text>
                <View style={[styles.badge, { backgroundColor: meta.bg, alignSelf: "flex-start" }]}>
                  <Text style={{ color: meta.fg, fontSize: 10, fontWeight: "700" }}>{meta.label}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => removeFavorite(listing.id)} style={styles.removeBtn}>
                <Text style={{ fontSize: 18 }}>🗑️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={!loading && <Text style={styles.empty}>Nothing saved yet — tap the heart on any listing to save it here.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { fontSize: 18, fontWeight: "800", color: COLORS.navy, padding: 16, paddingBottom: 0 },
  card: { flexDirection: "row", backgroundColor: "white", borderRadius: 14, padding: 10, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", gap: 10 },
  thumb: { width: 64, height: 64, borderRadius: 10 },
  thumbPlaceholder: { backgroundColor: COLORS.slate },
  title: { fontWeight: "700", fontSize: 14, color: COLORS.navy },
  location: { fontSize: 12, color: COLORS.slate, marginTop: 2 },
  price: { fontSize: 12, fontWeight: "700", color: COLORS.navy, marginTop: 2 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, marginTop: 4 },
  removeBtn: { padding: 8 },
  empty: { textAlign: "center", color: COLORS.slate, marginTop: 40, paddingHorizontal: 30 },
});
