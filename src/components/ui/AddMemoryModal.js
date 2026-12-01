import SelectTrigger from "./SelectTrigger";
import InfoCallout from "./InfoCallout";
import RecordIcon from "./RecordIcon";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { settingsSelectionStyle, radius, space, type, MIN_TOUCH } from "../../theme";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { api } from "../../utils/api";
import { useRecordSave } from "../../utils/useRecords";
import { memoryToApp, milestoneToApp } from "../../utils/adapters";
import { pickImage, pickerAvailable } from "../../utils/imagePicker";
import { todayLocal, ageAtDate, monthsBetween } from "../../utils/dates";
import { DOMAINS, milestoneDomain, resolveDevelopmentCategory, suggestedTitles } from "../../utils/milestoneChecklist";
import OptionSheet from "./OptionSheet";
import { useToast } from "./Toast";

import { DateField } from "./DateField";

import RecordFormSheet, { RecordFormGroup, RecordFormRow } from "./RecordFormSheet";

// Add one entry to the Gallery — either a photo memory or a developmental
// milestone. One form, because from the parent's side they are the same act:
// "something happened today, keep it".
//
// They stay two record types underneath, and the difference is not cosmetic:
// a milestone travels to a healthcare professional in the QR consultation
// snapshot, a photo memory never leaves the account. The form says so out
// loud, because nothing in the app ever did — which is exactly why the two
// felt like duplicates.
//
// Before this, the milestone half was unreachable: the only way to record one
// was ticking a box on a fixed six-item checklist, all under nine months, in
// an app built for 0-6 years. "First steps" had nowhere to go but here, filed
// as a memory the doctor would never see.
//
// `onSaved(record, kind)` receives the already-adapted record so the caller
// prepends to the right list without refetching.
export default function AddMemoryModal({ visible, profile, milestones = [], editMemory = null, recordKind = "memory", onClose, onSaved }) {
    const { colors } = useTheme();
    const styles = useMemo(() => makeStyles(colors), [colors]);
    const { t } = useLanguage();
    const toast = useToast();

    const [kind, setKind] = useState("memory"); // "memory" | "milestone"
    const [caption, setCaption] = useState("");
    const [title, setTitle] = useState("");
    const [notes, setNotes] = useState("");
    const [date, setDate] = useState(todayLocal());
    const [photoUri, setPhotoUri] = useState("");
    const [saving, setSaving] = useState(false);
    const [category, setCategory] = useState("");
    const [categoryChosen, setCategoryChosen] = useState(false);
    const [categoryError, setCategoryError] = useState("");
    const [categoryAnchor, setCategoryAnchor] = useState(null);
    const categoryTrigger = useRef(null);

    const photoAttempt = useRef({ current: null });
    const [recovering, setRecovering] = useState(false);
    const editing = !!editMemory;
    const isMilestone = (editing ? recordKind : kind) === "milestone";
    const saveRecord = useRecordSave(visible, profile.id, isMilestone ? "milestones" : "memories", editMemory?.id);
    const active = useRef(false), pending = useRef(false);
    useEffect(() => {
        active.current = visible;
        photoAttempt.current = { current: null };
        setRecovering(false);
        setCategoryAnchor(null);
        setCategoryError("");
        if (visible) {
            setCategory(editMemory ? resolveDevelopmentCategory(editMemory, recordKind) : "");
            setCategoryChosen(!!editMemory?.developmentCategory);
        }
        if (visible && editMemory) {
            setCaption(editMemory.title || ""); setTitle(editMemory.title || "");
            setNotes(editMemory.description || ""); setDate(editMemory.date || "");
        }
        return () => { active.current = false; };
    }, [visible, profile.id, editMemory?.id, recordKind]);

    const changeTitle = value => {
        setTitle(value);
        if (!categoryChosen) setCategory(milestoneDomain(value));
        setCategoryError("");
    };

    // Checklist items this child has not recorded yet, drawn from their own
    // age band. Tapping one fills the exact title the Development Checklist
    // matches on, which is what makes the box tick — free text that matches
    // nothing is still a valid milestone, it just isn't on the list.
    //
    // The age argument is not optional in spirit: the checklist holds ~146
    // items spanning 2 months to 5 years, so an age-blind list would offer
    // "Holds head up when on tummy" to the parent of a four-year-old.
    const chips = useMemo(
        () =>
            isMilestone
                ? suggestedTitles(milestones, monthsBetween(profile.dateOfBirth, todayLocal()))
                : [],
        [isMilestone, milestones, profile.dateOfBirth],
    );

    const reset = () => {
        setCaption("");
        setTitle("");
        setNotes("");
        setPhotoUri("");
        setDate(todayLocal());
        setCategory(""); setCategoryChosen(false); setCategoryError(""); setCategoryAnchor(null);
        // `kind` deliberately survives — a parent adding two milestones in a
        // row should not have to re-pick the type each time.
    };

    const handleSave = async () => {
        if (pending.current) return;
        const attempt = photoAttempt.current;
        const name = (isMilestone ? title : caption).trim();
        if (!name) {
            toast.error(isMilestone ? "Please enter a milestone" : "Please enter a caption");
            return;
        }
        if (isMilestone && !editing && !category) {
            setCategoryError("Choose a category for this milestone.");
            return;
        }
        pending.current = true;
        setSaving(true);
        try {
            if (editing) {
                const savedNotes = ((editMemory.demoNotePrefix || "") + notes) || null;
                const fields = isMilestone
                    ? { title: name, description: savedNotes, date_recorded: date || null,
                        ...(date !== editMemory.date ? { age_achieved: ageAtDate(profile.dateOfBirth, date) || null } : {}) }
                    : { caption: name, notes: savedNotes, date_recorded: date || null };
                const saved = await saveRecord({ ...fields, development_category: category || null });
                if (!active.current) return;
                onSaved?.((isMilestone ? milestoneToApp : memoryToApp)(saved), recordKind);
                toast.success(isMilestone ? "Milestone saved" : "Memory saved");
            } else if (isMilestone) {
                const fields = {
                    title: name,
                    description: notes.trim() || null,
                    date_recorded: date || todayLocal(),
                    is_completed: true,
                    development_category: category,
                    // Derived, never typed. This is the field the QR snapshot
                    // ships to the healthcare professional, and it was blank
                    // for every record the app itself created.
                    age_achieved: ageAtDate(profile.dateOfBirth, date || todayLocal()) || null,
                };
                const saved = photoUri
                    ? await (attempt.current ? attempt.current() : api.createMilestoneWithPhoto(profile.id, fields, photoUri, attempt))
                    : await saveRecord({ ...fields, photo_url: null });
                if (!active.current || photoAttempt.current !== attempt) return;
                if (onSaved) onSaved(milestoneToApp(saved), "milestone");
                toast.success("Milestone saved");
            } else {
                const date_recorded = date || todayLocal();
                const saved = photoUri
                    ? await (attempt.current ? attempt.current() : api.uploadMemory(profile.id, { photoUri, caption: name, notes, date_recorded, development_category: category || null }, attempt))
                    : await saveRecord({
                          caption: name,
                          notes: notes || null,
                          photo_url: null,
                          date_recorded,
                          development_category: category || null,
                      });
                if (!active.current || photoAttempt.current !== attempt) return;
                if (onSaved) onSaved(memoryToApp(saved), "memory");
                toast.success("Memory saved");
            }
            // Only clear on success — on failure everything typed stays put
            // instead of vanishing.
            if (active.current) { reset(); onClose(); }
        } catch (e) {
            if (active.current && photoAttempt.current === attempt) setRecovering(!!attempt.current);
            if (active.current) toast.error(e.message || (isMilestone ? "Could not save milestone" : "Could not save memory"));
        } finally {
            pending.current = false;
            setSaving(false);
        }
    };

    const KINDS = [
        { key: "memory", label: "Photo" },
        { key: "milestone", label: "Milestone" },
    ];

    return (
        <RecordFormSheet creationKey={"memory"} visible={visible} title={editing ? `Edit ${isMilestone ? "Milestone" : "Memory"}` : "Add to Gallery"}
            onClose={onClose} onSubmit={handleSave} busy={saving}
            cancelLabel={t("cancel")} submitLabel={t("save")}>
            {recovering ? <Text accessibilityLiveRegion="polite" style={{ color: colors.text }}>The photo save could not be confirmed. Tap Save to check the original submission.</Text> : (
            <RecordFormGroup>

                        {/* Which kind of entry — the only choice that changes
                            where this record goes. */}
                        {!editing && <View style={styles.segment}>
                            {KINDS.map((k) => {
                                const on = kind === k.key;
                                return (
                                    <TouchableOpacity
                                        key={k.key}
                                        style={[styles.segmentBtn, on && styles.segmentBtnOn, settingsSelectionStyle(colors, !!(on))]}
                                        onPress={() => setKind(k.key)}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: on }}
                                        accessibilityLabel={`Add a ${k.label.toLowerCase()}`}
                                    >
                                        {k.key === "milestone" ? <RecordIcon category="milestone" size={24} />
                                            : <RecordIcon category="memory" size={16} showBackground={false} />}
                                        <Text
                                            style={[[styles.segmentText, on && styles.segmentTextOn], {color: (on) ? colors.profileSettings.accent : colors.profileSettings.text}]}
                                        >
                                            {k.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>}

                            {isMilestone ? (
                                <>
                                    <RecordFormRow label={<Text style={styles.modalLabel}>Milestone</Text>}>

                                    <TextInput
                                        style={[styles.modalInput, { backgroundColor: "transparent", borderWidth: 0 }]}
                                        placeholder="First steps"
                                        placeholderTextColor={colors.placeholder}
                                        value={title}
                                        onChangeText={changeTitle}
                                    />
                                    </RecordFormRow>

                                    {!editing && chips.length > 0 && (
                                        <>
                                            <Text style={styles.chipsLabel}>
                                                From the Development Checklist
                                            </Text>
                                            <View style={styles.chips}>
                                                {chips.map((c) => (
                                                    <TouchableOpacity
                                                        key={c}
                                                        style={styles.chip}
                                                        onPress={() => changeTitle(c)}
                                                        accessibilityRole="button"
                                                    >
                                                        <Text style={styles.chipText}>{c}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </>
                                    )}
                                </>
                            ) : (
                                <>
                                    <RecordFormRow label={<Text style={styles.modalLabel}>Caption</Text>}>

                                    <TextInput
                                        style={[styles.modalInput, { backgroundColor: "transparent", borderWidth: 0 }]}
                                        placeholder="First steps!"
                                        placeholderTextColor={colors.placeholder}
                                        value={caption}
                                        onChangeText={setCaption}
                                    />
                                    </RecordFormRow>
                                </>
                            )}

                            <SelectTrigger ref={categoryTrigger} label={isMilestone && !editing ? "Category (required)" : "Category (optional)"}
                                error={categoryError} value={DOMAINS.find(domain => domain.key === category)?.label || "Not categorized"}
                                visible={!!categoryAnchor} onAnchorChange={setCategoryAnchor}
                                onPress={() => categoryTrigger.current?.measureInWindow((x,y,width,height) => setCategoryAnchor({x,y,width,height}))} />
                            <OptionSheet visible={visible && !!categoryAnchor} anchor={categoryAnchor} selectedKey={category}
                                options={isMilestone ? DOMAINS : [{ key: "", label: "Not categorized" }, ...DOMAINS]}
                                onClose={() => setCategoryAnchor(null)} onSelect={key => {
                                    setCategory(key); setCategoryChosen(true); setCategoryError(""); setCategoryAnchor(null);
                                }} />

                            <RecordFormRow label={<Text style={styles.modalLabel}>
                                {isMilestone ? "What happened (optional)" : "Notes (optional)"}
                            </Text>}>

                            <TextInput
                                style={[styles.modalInput, { backgroundColor: "transparent", borderWidth: 0 }]}
                                value={notes}
                                onChangeText={setNotes}
                            />
                            </RecordFormRow>

                            {/* A milestone is usually logged after the fact, and
                                its date is what the stored age is derived from. */}
                            <DateField
                                label={isMilestone ? "Date it happened" : "Date"}
                                value={date}
                                onChange={setDate}
                                maximumDate={editing && editMemory.date > todayLocal() ? editMemory.date : todayLocal()}
                            />

                            {!editing && pickerAvailable() && (
                                <TouchableOpacity
                                    style={styles.choosePhotoBtn}
                                    onPress={async () => {
                                        const uri = await pickImage();
                                        if (uri) setPhotoUri(uri);
                                    }}
                                >
                                    <Ionicons name="image-outline" size={16} color={colors.primary} />
                                    <Text style={styles.choosePhotoText}>
                                        {photoUri
                                            ? "Photo selected ✓ (tap to change)"
                                            : "Choose Photo from Device"}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* The distinction the app never showed. Stated as
                                fact — no nudge either way (PRODUCT.md P5). */}
                            {isMilestone && (
                                <InfoCallout message="Milestones are included when you share records with a healthcare professional. Photos are not." />
                            )}

            </RecordFormGroup>
            )}
        </RecordFormSheet>
    );
}

const makeStyles = (colors) =>
    StyleSheet.create({

        segment: {
            flexDirection: "row",
            gap: space.sm,
            marginBottom: space.lg,
        },
        segmentBtn: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: space.xs,
            minHeight: 44,
            paddingHorizontal: space.sm,
            borderRadius: radius.pill,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
        },
        segmentBtnOn: { backgroundColor: colors.primary, borderColor: colors.primary },
        segmentText: { ...type.label, color: colors.textSecondary },
        segmentTextOn: { color: colors.onPrimary },

        modalLabel: { ...type.subheading, color: colors.textMuted, marginBottom: space.sm },
        modalInput: {
            backgroundColor: colors.surfaceAlt,
            borderWidth: 0,
            borderColor: colors.border,
            borderRadius: radius.lg,
            borderCurve: "continuous",
            paddingHorizontal: space.md,
            minHeight: 52,
            paddingVertical: space.sm,
            fontSize: type.body.fontSize,
            fontFamily: type.body.fontFamily,
            color: colors.text,
            marginBottom: space.lg,
        },

        chipsLabel: { ...type.caption, color: colors.textMuted, marginBottom: space.sm },
        chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, marginBottom: space.lg },
        chip: {
            paddingHorizontal: space.md,
            paddingVertical: space.sm,
            minHeight: MIN_TOUCH,
            justifyContent: "center",
            borderRadius: radius.pill,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: "transparent",
            backgroundColor: colors.profileSettings.control[1],
            boxShadow: colors.profileSettings.iconShadow,
        },
        chipText: { ...type.caption, color: colors.textSecondary },

        choosePhotoBtn: {
            flexDirection: "row",
            alignItems: "center",
            gap: space.sm,
            minHeight: 44,
            marginBottom: space.lg,
        },
        choosePhotoText: { textAlign: "center", ...type.label, color: colors.primary },


    });
