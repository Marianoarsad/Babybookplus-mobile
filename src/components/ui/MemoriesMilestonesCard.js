import React, { useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { type } from "../../theme";
import { EmptyStateCard, MemoryVisualCard } from "../common/Cards";
import Gradient from "./Gradient";
import RecordIcon from "./RecordIcon";
import { ProfileViewAllButton } from "./ProfileVisuals";

export function MemoryGalleryGrid({ records, onOpenMemory }) {
    const { fontScale } = useWindowDimensions();
    const [width, setWidth] = useState(0);
    const columns = width > 0 && (width - 12) / 2 < 112 * fontScale ? 1 : 2;
    const rows = [];
    for (let i = 0; i < records.length; i += columns) rows.push(records.slice(i, i + columns));
    return <View onLayout={event => setWidth(Math.floor(event.nativeEvent.layout.width))}
        style={{ gap: 16 }}>
        {rows.map((row, index) => <View key={index} style={{ flexDirection: "row", gap: 12, alignItems: "stretch" }}>
            {row.map((record, itemIndex) => <MemoryVisualCard key={`${record.kind || "memory"}-${record.id || itemIndex}`}
                title={record.title} date={record.date} photoUrl={record.photoUrl}
                kind={record.kind || "memory"} style={{ flex: 1, minWidth: 0 }} onClick={() => onOpenMemory(record)} />)}
            {columns === 2 && row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>)}
    </View>;
}

export default function MemoriesMilestonesCard({ records, onOpenMemory, onViewAll }) {
    const { colors } = useTheme();
    const p = colors.memoriesSurface;
    return <View style={{ borderRadius: 28, padding: 16, marginBottom: 16, boxShadow: p.panelShadow }}>
        <Gradient pointerEvents="none" accessible={false} colors={p.panel}
            style={[StyleSheet.absoluteFill, { borderRadius: 28,
                boxShadow: `inset 1px 2px 2px ${p.highlight}, inset -1px -1px 2px ${p.shade}` }]} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 18 }}>
            <RecordIcon category="milestone" size={40} showBackground={false} />
            <Text accessibilityRole="header" style={{ ...type.heading, color: p.text, flex: 1, minWidth: 0 }}>Memories &amp; Milestones</Text>
            <ProfileViewAllButton onPress={onViewAll} accessibilityLabel="View all memories and milestones" />
        </View>
        {records.length ? <MemoryGalleryGrid records={records} onOpenMemory={onOpenMemory} />
            : <EmptyStateCard message="No memories yet. Tap Add to save your baby's precious moments." icon={<RecordIcon category="memory" size={20} />} />}
    </View>;
}
