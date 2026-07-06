import { useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/client";
import { COLORS, naira, VERIFICATION_META } from "../theme";

export default function LandlordListingsScreen() {
  const [listings, setListings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [l, p] = await Promise.all([api.get("/api/listings/mine/all"), api.get("/api/payments/mine")]);
      setListings(l.data.listings);
      setPayments(p.data.payments);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchAll(); }, [fetchAll]));

  const pending = payments.filter((p) => p.status === "ESCROW").reduce((s, p) => s + p.amount, 0);
  const released = payments.filter((p) => p.status === "RELEASED").reduce((s, p) => s + p.amount, 0);

  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Pending payout</Text>
          <Text style={[styles.statValue, { color: COLORS.amber }]}>{naira(pending)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Released to you</Text>
          <Text style={[styles.statValue, { color: COLORS.green }]}>{naira(released)}</Text>
        </View>
      </View>

      <Text style={styles.header}>My Listings ({listings.length})</Text>
      <FlatList
        data={listings}
        keyExtractor={(l) => l.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAll} />}
        contentContainerStyle={{ padding: 16, paddingTop: 0 }}
        renderItem={({ item }) => {
          const meta = VERIFICATION_META[item.verification] || VERIFICATION_META.UNVERIFIED;
          return (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowSub}>{item.location} · {naira(item.price)}/yr</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: meta.bg }]}>
                <Text style={{ color: meta.fg, fontSize: 10, fontWeight: "700" }}>{meta.label}</Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: item.status === "AVAILABLE" ? COLORS.greenSoft : "#F1F5F9" }]}>
                <Text style={{ fontSize: 10, fontWeight: "700", color: item.status === "AVAILABLE" ? COLORS.green : COLORS.slate }}>{item.status}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={!loading && <Text style={styles.empty}>No listings yet — publish your first one from the Add Listing tab.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  statsRow: { flexDirection: "row", gap: 10, padding: 16 },
  statCard: { flex: 1, backgroundColor: "white", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  statLabel: { fontSize: 12, color: COLORS.slate },
  statValue: { fontSize: 16, fontWeight: "800", marginTop: 4 },
  header: { fontSize: 15, fontWeight: "800", color: COLORS.navy, paddingHorizontal: 16, marginBottom: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "white", borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  rowTitle: { fontWeight: "700", fontSize: 13, color: COLORS.navy },
  rowSub: { fontSize: 11, color: COLORS.slate, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  empty: { textAlign: "center", color: COLORS.slate, marginTop: 20, paddingHorizontal: 30 },
});
