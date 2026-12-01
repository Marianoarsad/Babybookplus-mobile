import NeumorphicCard from './ui/NeumorphicCard';
import ScreenHeader, { useDetailHeader } from "./ui/ScreenHeader";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, View, Text, StyleSheet, Image, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurTargetView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { GrowthMetricIcon } from "./ui/GrowthVisuals";
import { useTheme } from "../context/ThemeContext";
import { type } from "../theme";
import { ageAtDate, shortDate } from "../utils/dates";
import { developmentCategoryLabel } from "../utils/milestoneChecklist";
import { useConfirmedRecords, useSessionEpoch } from "../utils/useRecords";
import { memoryToApp, milestoneToApp } from "../utils/adapters";
import { api } from "../utils/api";
import store from "../utils/recordStore.cjs";
import { exportMemoryPhoto } from "../utils/memoryPhoto";
import Modal from "./ui/AppModal";
import Gradient from "./ui/Gradient";
import RecordIcon from "./ui/RecordIcon";
import ImageViewer from "./ui/ImageViewer";
import AddMemoryModal from "./ui/AddMemoryModal";
import AnchoredMenu, { AnchoredMenuItem } from "./ui/AnchoredMenu";
import { DeleteConfirmation } from "./ui/RecordFormSheet";
import { DashboardControl } from "./ui/ConsultationsAppointmentsCard";
import { useToast } from "./ui/Toast";

function DateIcon({ size }) {
    const { colors } = useTheme();
    const p = colors.appointmentDashboard, art = colors.profileSurface;
    return <Gradient accessible={false} pointerEvents="none" colors={art.icon.blue}
        style={{ width: size, height: size, borderRadius: size / 2, flexShrink: 0, alignItems: "center", justifyContent: "center",
            boxShadow: `${p.rowShadow}, inset 1px 2px 3px ${p.highlight}` }}>
        <Image accessible={false} source={require("../assets/navbar/calendar-blue.png")}
            resizeMode="contain" style={{ width: size * 0.7, height: size * 0.7 }} />
    </Gradient>;
}

function Metric({ label, value, icon, styles, palette }) {
    return <NeumorphicCard testID={`memory-metric-${label.toLowerCase()}`} style={styles.metric}>
        {icon}<View style={styles.metricText}><Text style={[styles.label, styles.metricLabel]}>{label}</Text><Text style={styles.value}>{value || "Not recorded"}</Text></View>
    </NeumorphicCard>;
}

// Resolve the selected ID against this child's confirmed cache so edits propagate
// across entry points and removed records cannot leave stale actions behind.
export default function MemoryDetail({ visible, memory, profile, recordKind = "memory", onClose }) {
    const epoch = useSessionEpoch();
    if (!visible || !memory || String(memory.childId) !== String(profile.id)) return null;
    return <Detail key={`${epoch}:${profile.id}:${recordKind}:${memory.id}`} id={memory.id} profile={profile}
        recordKind={recordKind} epoch={epoch} onClose={onClose} />;
}

function Detail({ id, profile, recordKind, epoch, onClose }) {
    const { colors } = useTheme();
    const p = useMemo(() => ({ ...colors.appointmentDashboard, panel: [...colors.detailSurface.surface, colors.detailSurface.surface[1]], row: colors.detailSurface.surface, text: colors.detailSurface.text, secondary: colors.detailSurface.secondary, divider: colors.detailSurface.divider, highlight: colors.detailSurface.highlight, panelShadow: colors.detailSurface.shadow, rowShadow: colors.detailSurface.shadow }), [colors]);
    const styles = useMemo(() => makeStyles(p), [p]);
    const insets = useSafeAreaInsets(), { width, fontScale } = useWindowDimensions();
    const resource = recordKind === "milestone" ? "milestones" : "memories";
    const rows = useConfirmedRecords(profile.id, resource);
    const raw = rows.find(row => String(row.id) === String(id));
    const memory = raw ? (recordKind === "milestone" ? milestoneToApp(raw) : memoryToApp(raw)) : null;
    const label = recordKind === "milestone" ? "Milestone" : "Photo Memory";
    const toast = useToast(), menuRef = useRef(null), blurTarget = useRef(null), pending = useRef(false), active = useRef(true);
    const deleteAnchor = useRef(null);
    const [anchor, setAnchor] = useState(null), [zoom, setZoom] = useState(false), [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false), [busy, setBusy] = useState(""), [deleteError, setDeleteError] = useState("");
    useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
    useEffect(() => { if (!raw) onClose(); }, [raw, onClose]);
    const isCurrent = () => active.current && store.getEpoch() === epoch;
    const run = async (action, operation) => {
        if (pending.current || !isCurrent() || !raw) return;
        pending.current = true; setBusy(action); setAnchor(null);
        try { await operation(); }
        catch (error) {
            if (isCurrent()) {
                if (action === "delete") setDeleteError(error.message || "Could not delete this record. Try again.");
                else toast.error(error.message || "This action could not be completed. Try again.");
            }
        } finally { pending.current = false; if (isCurrent()) setBusy(""); }
    };
    const header = useDetailHeader();
    if (!memory) return null;
    const edit = () => { if (!pending.current) { setAnchor(null); setEditing(true); } };
    const confirmDelete = anchor => { if (!pending.current) { deleteAnchor.current = anchor; setAnchor(null); setDeleteError(""); setDeleting(true); } };
    const favorite = () => run("favorite", async () => {
        await api.updateRecord(profile.id, resource, id, { is_favorite: !memory.isFavorite }, { sessionEpoch: epoch });
        if (isCurrent()) toast.success(memory.isFavorite ? "Removed from Favorites" : "Added to Favorites");
    });
    const exportPhoto = action => run(action, async () => {
        const result = await exportMemoryPhoto(action, memory, recordKind, isCurrent);
        if (!isCurrent() || result === "cancelled") return;
        if (result === "saved") toast.success("Original photo saved");
        else toast.info({ shared: "Photo share completed", presented: "Photo share sheet closed", requested: "Download requested. Check your browser's downloads." }[result]);
    });
    const close = () => { if (!pending.current) onClose(); };
    const iconSize = width < 350 || fontScale > 1.2 ? 32 : 36;
    const glyph = colors.profileSurface.glyph;
    const menuActions = [
        { key: "edit", icon: "pencil-outline", color: glyph.blue, label: "Edit", onPress: edit },
        { key: "share", icon: "share-social-outline", color: glyph.blue, label: "Share", onPress: () => exportPhoto("share"), photo: true },
        { key: "download", icon: "download-outline", color: glyph.mint, label: "Download", onPress: () => exportPhoto("download"), photo: true },
        { key: "favorite", icon: memory.isFavorite ? "heart" : "heart-outline", color: glyph.pink, label: memory.isFavorite ? "Remove from Favorites" : "Add to Favorites", onPress: favorite },
        { key: "delete", icon: "trash-outline", color: colors.danger, label: "Delete", onPress: confirmDelete },
    ].filter(action => !action.photo || memory.photoUrl);
    return <Modal visible animationType="fade" onRequestClose={close}>
        <BlurTargetView ref={blurTarget} style={styles.root}>
        <Gradient colors={[colors.pageGradient[0], p.panel[1], p.panel[2]]} style={styles.root}>
            <ScreenHeader {...header.headerProps} title={`${label} Detail`} onBack={close} disabled={!!busy}
                actions={
                <DashboardControl ref={menuRef} appearance="text" radius={25} style={styles.roundControl}
                    disabled={!!busy} accessibilityRole="button" accessibilityLabel="More record actions" accessibilityState={{ expanded: !!anchor, disabled: !!busy }}
                    onPress={() => menuRef.current?.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }))}>
                    <Ionicons name="ellipsis-horizontal" size={23} color={colors.text} />
                </DashboardControl> } />

            <Animated.ScrollView {...header.scrollProps} contentContainerStyle={[styles.content, header.contentStyle, { paddingLeft: Math.max(insets.left, 16), paddingRight: Math.max(insets.right, 16), paddingBottom: insets.bottom + 28 }]}
                showsVerticalScrollIndicator={false}>
                <DashboardControl testID="memory-photo-frame" material={{ surface: p.panel }} radius={26} style={styles.photoCard}
                    onPress={() => setZoom(true)} disabled={!memory.photoUrl || !!busy}
                    accessibilityRole={memory.photoUrl ? "button" : undefined} accessibilityLabel={memory.photoUrl ? "View complete photo" : "No photo attached"}
                    accessibilityHint={memory.photoUrl ? "Opens the original image full screen" : undefined}
                    accessibilityState={{ disabled: !memory.photoUrl || !!busy }}>
                    <View style={styles.photoClip}>
                        {memory.photoUrl ? <Image accessible={false} source={{ uri: memory.photoUrl }} resizeMode="cover" style={styles.photo} /> :
                            <View style={[styles.photo, styles.placeholder]}><Ionicons name="image-outline" size={40} color={p.secondary} /><Text style={styles.label}>No photo attached</Text></View>}
                    </View>
                </DashboardControl>
                <NeumorphicCard testID="memory-details-panel" style={styles.details}>
                    <View style={styles.titleBody}><Text style={styles.memoryTitle}>{memory.title || "Untitled"}</Text><View style={styles.accent} /></View>
                    <View style={styles.divider} />
                    <Text style={styles.notes}>{memory.description || "No notes were added."}</Text>
                </NeumorphicCard>
                <View testID="memory-metadata-row" style={styles.metrics}>
                    <Metric label="Date" value={memory.date ? shortDate(memory.date) : "Not recorded"} styles={styles} palette={p} icon={<DateIcon size={iconSize} />} />
                    <Metric label="Age" value={ageAtDate(profile.dateOfBirth, memory.date)} styles={styles} palette={p} icon={<GrowthMetricIcon metric="head" circular size={iconSize} />} />
                    <Metric label="Type" value={developmentCategoryLabel(memory, recordKind)} styles={styles} palette={p}
                        icon={<RecordIcon category={recordKind} size={iconSize} />} />
                </View>
                {!memory.photoUrl && <Text style={styles.photoHint}>No photo is attached. Share and Download are unavailable.</Text>}
            </Animated.ScrollView>
        </Gradient>
        </BlurTargetView>
        <AnchoredMenu visible={!!anchor} anchor={anchor} onClose={() => setAnchor(null)} appearance="actions" blurTarget={blurTarget} dimBackdrop={false}>
            {menuActions.map((action, index) => <AnchoredMenuItem key={action.key} label={action.label} onPress={action.onPress}
                onPressWithAnchor={action.key === "delete" ? action.onPress : undefined}
                variant="action" divider={index < menuActions.length - 1} disabled={!!busy}
                leading={<View style={styles.menuIcon} accessible={false}>
                    <Ionicons name={action.icon} size={24} color={action.color} accessible={false} />
                </View>} />)}
        </AnchoredMenu>
        <ImageViewer visible={zoom} uri={memory.photoUrl} onClose={() => setZoom(false)} />
        {editing ? <AddMemoryModal visible profile={profile} editMemory={memory} recordKind={recordKind} onClose={() => setEditing(false)} /> : null}
        <DeleteConfirmation anchor={deleteAnchor.current} visible={deleting} blurTarget={blurTarget} title={`Delete ${label.toLowerCase()}?`} message="This permanently deletes the record and its attached photo. This cannot be undone."
            busy={busy === "delete"} error={deleteError} onCancel={() => { if (!pending.current) setDeleting(false); }}
            onConfirm={() => run("delete", async () => {
                await api.deleteRecord(profile.id, resource, id, { sessionEpoch: epoch });
                if (isCurrent()) { toast.success(`${label} deleted`); onClose(); }
            })} />
    </Modal>;
}

const makeStyles = p => StyleSheet.create({
    root: { flex: 1 },
    header: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 16 },
    roundControl: { width: 46, height: 46, flexShrink: 0, alignItems: "center", justifyContent: "center" },
    backControl: { minHeight: 46, paddingHorizontal: 12, flexDirection: "row", gap: 4, flexShrink: 0, alignItems: "center", justifyContent: "center" },
    headerTitle: { ...type.heading, fontSize: 21, lineHeight: 26, fontWeight: "800", color: p.text, textAlign: "center", flex: 1 },
    content: { gap: 16, paddingTop: 6, width: "100%", maxWidth: 800, alignSelf: "center" },
    photoCard: { padding: 7, borderRadius: 26, boxShadow: p.panelShadow },
    photoClip: { aspectRatio: 4 / 3, borderRadius: 20, overflow: "hidden" },
    photo: { width: "100%", height: "100%" }, placeholder: { alignItems: "center", justifyContent: "center", gap: 12 },
    metrics: { flexDirection: "row", gap: 8, alignItems: "stretch" },
    metric: { flex: 1, minWidth: 0, alignItems: "center", gap: 8, borderRadius: 24, paddingHorizontal: 8, paddingVertical: 14, minHeight: 126 },
    metricText: { alignSelf: "stretch", minWidth: 0, gap: 4 }, label: { ...type.body, fontSize: 14, lineHeight: 20, color: p.secondary },
    metricLabel: { fontSize: 12, textAlign: "center" },
    value: { ...type.body, fontSize: 14, lineHeight: 20, fontWeight: "800", color: p.text, textAlign: "center" },
    details: { padding: 16, borderRadius: 24 },
    titleBody: { minWidth: 0, gap: 5 },
    memoryTitle: { ...type.heading, fontSize: 22, lineHeight: 28, fontWeight: "800", color: p.text },
    accent: { width: 32, height: 3, borderRadius: 2, backgroundColor: p.azure, marginTop: 3 },
    divider: { height: 1, backgroundColor: p.divider, marginVertical: 18 },
    notes: { ...type.body, fontSize: 16, lineHeight: 24, color: p.text },
    menuIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
    photoHint: { ...type.caption, color: p.secondary, textAlign: "center" },
});
