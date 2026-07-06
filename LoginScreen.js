import { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl } from "react-native";
import { api } from "../api/client";
import { COLORS, naira } from "../theme";

export default function AdminDashboardScreen() {
  const [payments, setPayments] = useState([]);
  const [flagged, setFlagged] = useState([]);
  const [kycQueue, setKycQueue] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [p, f, k, r] = await Promise.all([
      api.get("/api/payments"),
      api.get("/api/listings/flagged/all"),
      api.get("/api/kyc/manual-review"),
      api.get("/api/reports", { params: { status: "OPEN" } }),
    ]);
    setPayments(p.data.payments.filter((x) => x.status === "ESCROW"));
    setFlagged(f.data.listings);
    setKycQueue(k.data.users);
    setReports(r.data.reports);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  async function release(id) {
    try {
      await api.post(`/api/payments/${id}/release`);
      Alert.alert("Released", "Payment sent to the landlord.");
      fetchAll();
    } catch (err) {
      Alert.alert("Failed", err?.response?.data?.error || "Try again.");
    }
  }

  async function reviewListing(id, approve) {
    await api.post(`/api/listings/${id}/admin-review`, { approve });
    fetchAll();
  }

  async function reviewKyc(userId, approve) {
    await api.post(`/api/kyc/${userId}/admin-review`, { approve });
    fetchAll();
  }

  async function resolveReport(id, status) {
    await api.post(`/api/reports/${id}/resolve`, { status });
    fetchAll();
  }

  const sections = [
    { title: `Pending payments (${payments.length})`, data: payments, type: "payment" },
    { title: `Safety reports (${reports.length})`, data: reports, type: "report" },
    { title: `Flagged addresses (${flagged.length})`, data: flagged, type: "listing" },
    { title: `KYC manual review (${kycQueue.length})`, data: kycQueue, type: "kyc" },
  ];

  return (
    <FlatList
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAll} />}
      data={sections}
      keyExtractor={(s) => s.title}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item: section }) => (
        <View style={{ marginBottom: 24 }}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.data.map((row) => (
            <View key={row.id} style={styles.row}>
              {section.type === "payment" && (
                <>
                  <Text style={styles.rowTitle}>{row.listing.title} — {naira(row.amount)}</Text>
                  <TouchableOpacity style={styles.approveBtn} onPress={() => release(row.id)}>
                    <Text style={styles.btnText}>Confirm & release</Text>
                  </TouchableOpacity>
                </>
              )}
              {section.type === "report" && (
                <>
                  <Text style={styles.rowTitle}>{row.reason}{row.listing ? ` — ${row.listing.title}` : ""}</Text>
                  <Text style={styles.rowSub}>Reported by {row.reporter.name}: {row.details || "No details given"}</Text>
                  <View style={styles.btnRow}>
                    <TouchableOpacity style={styles.approveBtn} onPress={() => resolveReport(row.id, "RESOLVED")}><Text style={styles.btnText}>Mark resolved</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.rejectBtn} onPress={() => resolveReport(row.id, "DISMISSED")}><Text style={styles.btnText}>Dismiss</Text></TouchableOpacity>
                  </View>
                </>
              )}
              {section.type === "listing" && (
                <>
                  <Text style={styles.rowTitle}>{row.title} — {row.location}</Text>
                  <View style={styles.btnRow}>
                    <TouchableOpacity style={styles.approveBtn} onPress={() => reviewListing(row.id, true)}><Text style={styles.btnText}>Approve</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.rejectBtn} onPress={() => reviewListing(row.id, false)}><Text style={styles.btnText}>Reject</Text></TouchableOpacity>
                  </View>
                </>
              )}
              {section.type === "kyc" && (
                <>
                  <Text style={styles.rowTitle}>{row.name} — {row.email}</Text>
                  <Text style={styles.rowSub}>Face match confidence: {row.faceMatchScore ?? "N/A"}%</Text>
                  <View style={styles.btnRow}>
                    <TouchableOpacity style={styles.approveBtn} onPress={() => reviewKyc(row.id, true)}><Text style={styles.btnText}>Approve</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.rejectBtn} onPress={() => reviewKyc(row.id, false)}><Text style={styles.btnText}>Reject</Text></TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          ))}
          {section.data.length === 0 && <Text style={styles.empty}>Nothing here — all caught up.</Text>}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  sectionTitle: { fontWeight: "800", fontSize: 15, color: COLORS.navy, marginBottom: 10 },
  row: { backgroundColor: "white", borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  rowTitle: { fontWeight: "700", fontSize: 13, color: COLORS.navy },
  rowSub: { fontSize: 12, color: COLORS.slate, marginTop: 2 },
  btnRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  approveBtn: { backgroundColor: COLORS.green, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, marginTop: 8, alignItems: "center" },
  rejectBtn: { backgroundColor: COLORS.red, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, marginTop: 8, alignItems: "center" },
  btnText: { color: "white", fontWeight: "700", fontSize: 12 },
  empty: { color: COLORS.slate, fontSize: 13 },
});
