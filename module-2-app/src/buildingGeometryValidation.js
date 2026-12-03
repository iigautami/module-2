import { geometryRatios } from "./geometryRatios.js";
function boxValid(value, badge = false) {
    if (!value || typeof value !== "object")
        return false;
    const b = value;
    return ["x", "y", "width", ...(badge ? [] : ["height"])].every(k => typeof b[k] === "number" && Number.isFinite(b[k]) && (k === "width" || k === "height" ? Number(b[k]) >= 1 && Number(b[k]) <= 150 : Number(b[k]) >= -100 && Number(b[k]) <= 150));
}
export function isBuildingGeometry(value) {
    if (!value || typeof value !== "object")
        return false;
    const g = value;
    return g.version === 1 && boxValid(g.door) && !!g.windows && ["yesno", "sort", "fill"].every(id => {
        const w = g.windows[id];
        return boxValid(w) && boxValid(w.badge, true) && boxValid(w.stars);
    });
}
export function hasLockedRatios(g) {
    const matches = (width, height, ratio) => Math.abs(width / height - ratio) < 1e-9;
    return matches(g.door.width, g.door.height, geometryRatios.door) && Object.values(g.windows).every(w => matches(w.width, w.height, geometryRatios.window) && matches(w.stars.width, w.stars.height, geometryRatios.stars));
}
