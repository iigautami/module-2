import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { factoryGeometry, isBuildingGeometry, normalizeGeometry, layoutStorageKey, targetBox, updateTarget } from "./buildingGeometry";
export const layoutTargets = [
    { id: "yesno.window", label: "Top window · Yes / No" }, { id: "sort.window", label: "Left window · Sorting" }, { id: "fill.window", label: "Right window · Fill Ups" },
    { id: "yesno.badge", label: "Yes / No badge" }, { id: "sort.badge", label: "Sorting badge" }, { id: "fill.badge", label: "Fill Ups badge" },
    { id: "yesno.stars", label: "Yes / No stars" }, { id: "sort.stars", label: "Sorting stars" }, { id: "fill.stars", label: "Fill Ups stars" }, { id: "door", label: "Lesson door" },
];
export default function LayoutControls({ geometry, target, preview, dirty, canUndo, onTarget, onChange, onPreview, onUndo, onSaved, onClose }) {
    const box = targetBox(geometry, target);
    const [notice, setNotice] = useState("");
    const [saving, setSaving] = useState(false);
    const input = useRef(null);
    const change = (key, value) => {
        if (!Number.isFinite(value))
            return;
        const clamped = Math.min(150, Math.max(key === "width" || key === "height" ? 1 : -100, value));
        onChange(updateTarget(geometry, target, { [key]: Math.round(clamped * 100) / 100 }));
        setNotice("");
    };
    const save = async () => {
        setSaving(true);
        try {
            const response = await fetch("/__module2/building-layout", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(geometry) });
            if (!response.ok)
                throw new Error("Project save unavailable");
            localStorage.setItem(layoutStorageKey, JSON.stringify(geometry));
            onSaved();
            setNotice("Saved to the local project.");
        }
        catch {
            try {
                localStorage.setItem(layoutStorageKey, JSON.stringify(geometry));
                onSaved();
                setNotice("Saved in this browser. Export JSON to keep a project copy.");
            }
            catch {
                setNotice("Save unavailable. Use Export JSON to keep your changes.");
            }
        }
        finally {
            setSaving(false);
        }
    };
    const download = () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(geometry, null, 2) + "\n"], { type: "application/json" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "manners-building-layout.json";
        a.click();
        URL.revokeObjectURL(url);
    };
    return _jsxs("aside", { className: "m2-layout-panel", "aria-label": "Building layout controls", children: [_jsxs("div", { className: "m2-layout-panel-heading", children: [_jsx("h1", { children: "Building layout" }), _jsx("button", { type: "button", onClick: onClose, "aria-label": "Close layout editor", children: "\u00D7" })] }), _jsx("p", { children: "Drag an item to move it. Resize from its corner or enter either dimension. Proportions stay locked." }), _jsxs("label", { children: ["Selected item", _jsx("select", { "aria-label": "Selected item", value: target, onChange: e => onTarget(e.target.value), children: layoutTargets.map(item => _jsx("option", { value: item.id, children: item.label }, item.id)) })] }), _jsxs("label", { children: ["Window preview", _jsxs("select", { "aria-label": "Window preview", value: preview, onChange: e => onPreview(e.target.value), children: [_jsx("option", { value: "locked", children: "Locked" }), _jsx("option", { value: "available", children: "Available" }), _jsx("option", { value: "completed", children: "Completed \u00B7 3 stars" })] })] }), _jsx("div", { className: "m2-layout-ratio-lock", children: "Proportions locked" }), _jsx("div", { className: "m2-layout-fields", children: ["x", "y", "width", ...(target.endsWith(".badge") ? [] : ["height"])].map(key => _jsxs("label", { children: [key === "x" ? "Horizontal (%)" : key === "y" ? "Vertical (%)" : key === "width" && target.endsWith(".badge") ? "Badge size (%)" : `${key === "width" ? "Width" : "Height"} (%)`, _jsx("input", { type: "number", step: "0.1", min: key === "x" || key === "y" ? -100 : 1, max: "150", value: Math.round(box[key] * 100) / 100, onChange: e => change(key, e.target.valueAsNumber) })] }, key)) }), _jsxs("p", { className: "m2-layout-hint", children: [target.endsWith(".badge") || target.endsWith(".stars") ? "Values are relative to this window. All artwork keeps its original proportions." : "Values are relative to the building, so placement scales across devices.", " Arrow keys move a selected item by 0.1%; hold Shift for 1%."] }), _jsxs("div", { className: "m2-layout-actions", children: [_jsx("button", { type: "button", onClick: onUndo, disabled: !canUndo, children: "Undo" }), _jsx("button", { type: "button", onClick: () => { onChange(factoryGeometry()); setNotice(""); }, children: "Reset layout" }), _jsx("button", { type: "button", onClick: download, children: "Export JSON" }), _jsx("button", { type: "button", onClick: () => input.current?.click(), children: "Import JSON" }), _jsx("button", { type: "button", className: "m2-layout-save", disabled: saving, onClick: save, children: saving ? "Saving…" : "Save layout" })] }), _jsx("input", { ref: input, type: "file", accept: "application/json,.json", hidden: true, onChange: async (e) => {
                    const file = e.target.files?.[0];
                    if (!file)
                        return;
                    try {
                        const parsed = JSON.parse(await file.text());
                        if (!isBuildingGeometry(parsed))
                            throw new Error();
                        onChange(normalizeGeometry(parsed));
                        setNotice("Layout imported. Save to keep it.");
                    }
                    catch {
                        setNotice("That file is not a valid building layout.");
                    }
                    e.target.value = "";
                } }), _jsxs("div", { className: "m2-layout-status", role: "status", children: [dirty ? "Unsaved changes" : notice || "Layout ready", dirty && notice ? ` · ${notice}` : ""] })] });
}
