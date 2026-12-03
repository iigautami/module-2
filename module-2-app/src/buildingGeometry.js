import saved from "./buildingGeometryData.js";
import { geometryRatios } from "./geometryRatios";
export const layoutStorageKey = "neuronest-manners-building-layout-v1";
export function factoryGeometry() {
    const window = (x, y) => ({ x, y, width: 16.8, height: 16.5, badge: { x: 33.5, y: -11 + 5.5 * geometryRatios.window * 210 / 215, width: 33 }, stars: { x: 21, y: 79, width: 58, height: 22 } });
    return { version: 1, windows: { yesno: window(41.7, 10.5), sort: window(24, 37.5), fill: window(59.4, 37.5) }, door: { x: 40.8, y: 60.4, width: 16.1, height: 16.1 / geometryRatios.door } };
}
export { isBuildingGeometry } from "./buildingGeometryValidation";
import { isBuildingGeometry } from "./buildingGeometryValidation";
export function initialGeometry() {
    const alignmentRevisionKey = `${layoutStorageKey}-door-badges-oct17`;
    let geometry = isBuildingGeometry(saved) ? normalizeGeometry(saved) : factoryGeometry();
    try {
        const local = JSON.parse(localStorage.getItem(layoutStorageKey) || "null");
        if (isBuildingGeometry(local))
            geometry = normalizeGeometry(local);
        // Apply the approved alignment once, preserving other locally edited positions.
        if (isBuildingGeometry(local) && localStorage.getItem(alignmentRevisionKey) !== "1") {
            const approved = factoryGeometry();
            geometry.door = approved.door;
            for (const id of ["yesno", "sort", "fill"])
                geometry.windows[id].badge = approved.windows[id].badge;
            localStorage.setItem(layoutStorageKey, JSON.stringify(geometry));
        }
        localStorage.setItem(alignmentRevisionKey, "1");
    }
    catch { }
    return geometry;
}
export function targetBox(g, target) {
    if (target === "door")
        return g.door;
    const [id, part] = target.split(".");
    return part === "window" ? g.windows[id] : g.windows[id][part];
}
export function targetRatio(target) {
    return target.endsWith(".badge") ? null : target === "door" ? geometryRatios.door : target.endsWith(".stars") ? geometryRatios.stars : geometryRatios.window;
}
export function updateTarget(g, target, changes) {
    const next = structuredClone(g);
    const box = targetBox(next, target);
    const ratio = targetRatio(target);
    const adjusted = { ...changes };
    if (ratio && (changes.width !== undefined || changes.height !== undefined)) {
        const requestedWidth = changes.width ?? changes.height * ratio;
        const width = Math.min(150, 150 * ratio, Math.max(1, ratio, requestedWidth));
        adjusted.width = width;
        adjusted.height = width / ratio;
    }
    if (target.endsWith(".badge"))
        delete box.height;
    Object.assign(box, adjusted);
    return next;
}
export function normalizeGeometry(g) {
    let next = updateTarget(g, "door", { width: g.door.width });
    for (const id of ["yesno", "sort", "fill"]) {
        next = updateTarget(next, `${id}.window`, { width: g.windows[id].width });
        next = updateTarget(next, `${id}.stars`, { width: g.windows[id].stars.width });
        next = updateTarget(next, `${id}.badge`, { width: g.windows[id].badge.width });
    }
    return next;
}
