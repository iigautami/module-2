import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { activities } from "./content";
import { Badge } from "./Shared";
import { targetBox, updateTarget } from "./buildingGeometry";
const root = "/module2/neuronest-window-door-assets-final";
const position = (b) => ({ left: `${b.x}%`, top: `${b.y}%`, width: `${b.width}%`, ...(b.height === undefined ? {} : { height: `${b.height}%` }), bottom: "auto" });
export default function LearningBuilding({ selected, unlocked, stars, onSelect, geometry, editor }) {
    const [hover, setHover] = useState(null);
    const host = useRef(null);
    const gesture = useRef(null);
    const state = (id) => selected === id ? "selected" : hover === id ? "hover" : "normal";
    const begin = (event) => {
        if (!editor || !event.isPrimary || event.button !== 0 || gesture.current)
            return;
        const node = event.target.closest("[data-layout-target]");
        const target = node?.dataset.layoutTarget;
        if (!target)
            return;
        const id = target.split(".")[0];
        const parent = target.endsWith(".badge") || target.endsWith(".stars") ? host.current?.querySelector(`[data-layout-target="${id}.window"]`) : host.current;
        const bounds = parent?.getBoundingClientRect();
        if (!bounds)
            return;
        event.preventDefault();
        event.stopPropagation();
        editor.onTarget(target);
        editor.onGestureStart();
        gesture.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, width: bounds.width, height: bounds.height, target, geometry: structuredClone(geometry), resize: !!event.target.closest("[data-resize]") };
        host.current?.setPointerCapture(event.pointerId);
    };
    const move = (event) => {
        const g = gesture.current;
        if (!g || !editor || event.pointerId !== g.pointer)
            return;
        const box = targetBox(g.geometry, g.target);
        const dx = (event.clientX - g.x) / g.width * 100, dy = (event.clientY - g.y) / g.height * 100;
        const widthPx = box.width * g.width / 100;
        const heightPx = "height" in box ? box.height * g.height / 100 : widthPx;
        const scale = Math.max(.01, (widthPx * (widthPx + event.clientX - g.x) + heightPx * (heightPx + event.clientY - g.y)) / (widthPx ** 2 + heightPx ** 2));
        const changes = g.resize ? { width: Math.round(box.width * scale * 100) / 100 } : { x: Math.round(Math.min(150, Math.max(-100, box.x + dx)) * 100) / 100, y: Math.round(Math.min(150, Math.max(-100, box.y + dy)) * 100) / 100 };
        editor.onChange(updateTarget(g.geometry, g.target, changes));
    };
    let outline = null;
    if (editor) {
        const target = editor.target, box = targetBox(geometry, target);
        if (target === "door" || target.endsWith(".window"))
            outline = box;
        else {
            const window = geometry.windows[target.split(".")[0]];
            outline = { x: window.x + window.width * box.x / 100, y: window.y + window.height * box.y / 100, width: window.width * box.width / 100, height: "height" in box ? window.height * box.height / 100 : window.width * box.width / 100 * 210 / 215 };
        }
    }
    return _jsxs("div", { ref: host, className: `m2-building${editor ? " m2-building-editing" : ""}`, "aria-label": "Manners learning building", tabIndex: editor ? 0 : undefined, onPointerDownCapture: begin, onPointerMove: move, onPointerUp: event => { if (gesture.current?.pointer === event.pointerId)
            gesture.current = null; }, onPointerCancel: () => { gesture.current = null; }, onKeyDown: event => {
            if (!editor || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key))
                return;
            event.preventDefault();
            editor.onGestureStart();
            const b = targetBox(geometry, editor.target), step = event.shiftKey ? 1 : .1;
            editor.onChange(updateTarget(geometry, editor.target, { x: Math.round((b.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0)) * 100) / 100, y: Math.round((b.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0)) * 100) / 100 }));
        }, children: [_jsx("img", { className: "m2-building-art", src: "/assets/manners-building.svg", alt: "Golden three-storey school building", draggable: false }), ["yesno", "sort", "fill"].map(id => _jsxs("button", { type: "button", className: "m2-window", style: position(geometry.windows[id]), "data-layout-target": `${id}.window`, "aria-label": `${activities[id].name}${!unlocked[id] ? ", locked until the previous step is complete" : ""}; ${stars[id]} of 3 stars`, "aria-pressed": selected === id, onClick: () => { if (!editor)
                    onSelect(id); }, onMouseEnter: () => setHover(id), onMouseLeave: () => setHover(null), onFocus: () => setHover(id), onBlur: () => setHover(null), children: [_jsx("img", { className: "m2-window-art", src: `${root}/window-${!unlocked[id] ? "locked-normal" : `${stars[id] === 3 ? "completed" : "available"}-${state(id)}`}.png`, alt: "", draggable: false }), _jsx("span", { className: "m2-edit-part m2-window-badge", "data-layout-target": `${id}.badge`, style: position(geometry.windows[id].badge), children: _jsx(Badge, { src: activities[id].badge }) }), _jsx("img", { className: "m2-window-stars", "data-layout-target": `${id}.stars`, style: position(geometry.windows[id].stars), src: `/assets/building-handoff/stars-${stars[id]}.png`, alt: "", draggable: false })] }, id)), _jsxs("button", { type: "button", className: "m2-door", style: position(geometry.door), "data-layout-target": "door", "aria-label": "Open Manners lessons", "aria-pressed": selected === "lesson", onClick: () => { if (!editor)
                    onSelect("lesson"); }, onMouseEnter: () => setHover("lesson"), onMouseLeave: () => setHover(null), children: [_jsx("img", { src: `${root}/door-${state("lesson")}.png`, alt: "", draggable: false }), _jsx("span", { children: "Lessons" })] }), editor && outline && _jsx("div", { className: "m2-layout-outline", style: position(outline), "data-layout-target": editor.target, children: _jsx("span", { "data-resize": true, className: "m2-layout-resize", "aria-hidden": "true" }) })] });
}
