const worldIds = new Set(["sky", "clouds", "hills", "ground", "building", "car", "foliage"]);
// One camera maps the approved composition into the viewport. Every world
// layer shares its scale and offset, so steps stay on the same ground pixels.
export function sceneCamera(viewport, reference, building, car, profile) {
    const buildingWidth = reference.width * building.width / 100;
    const buildingHeight = buildingWidth / (building.aspect || 517 / 792);
    const buildingLeft = reference.width * building.x / 100;
    const buildingTop = reference.height * building.y / 100;
    const portrait = profile === "landscape" ? false : viewport.width / viewport.height <= 1.2;
    const cover = Math.max(viewport.width / reference.width, viewport.height / reference.height);
    const carLeft = car ? reference.width * car.x / 100 : buildingLeft;
    const carWidth = car ? reference.width * car.width / 100 : 0;
    const carBottom = car ? reference.height * car.y / 100 + carWidth / (car.aspect || 1) : buildingTop + buildingHeight;
    const protectedLeft = Math.min(buildingLeft, carLeft);
    const protectedRight = Math.max(buildingLeft + buildingWidth, carLeft + carWidth);
    const protectedBottom = Math.max(buildingTop + buildingHeight, carBottom);
    const buildingCentre = buildingLeft + buildingWidth / 2;
    const protectedWidth = portrait
        ? 2 * Math.max(buildingCentre - protectedLeft, protectedRight - buildingCentre)
        : protectedRight - protectedLeft;
    const scale = Math.min(cover, viewport.height * 0.84 / (buildingHeight + 40), viewport.width / (protectedWidth + 40), viewport.height / (protectedBottom - buildingTop + 80));
    const width = reference.width * scale;
    const height = reference.height * scale;
    const desiredX = portrait
        ? viewport.width / 2 - (buildingLeft + buildingWidth / 2) * scale
        : (viewport.width - width) / 2;
    const margin = 12;
    const x = portrait ? desiredX : Math.max(margin - protectedLeft * scale, Math.min(viewport.width - margin - protectedRight * scale, desiredX));
    const desiredY = viewport.height * 0.84 - (buildingTop + buildingHeight) * scale;
    const y = portrait
        ? viewport.height / 2 - (buildingTop + buildingHeight / 2) * scale
        : Math.max(viewport.height - height, Math.min(0, desiredY));
    return { scale, x, y };
}
export function fitSceneBox(id, box, viewport, reference, building, car, profile) {
    const narrow = profile === "landscape" ? false : viewport.width / viewport.height <= 1.2;
    if (id === "card") {
        const aspect = box.aspect || 0.9;
        const requestedWidth = viewport.width * (narrow ? 0.9 : box.width / 100);
        const width = Math.min(requestedWidth, viewport.height * (narrow ? 0.86 : Math.max(0.1, 0.97 - box.y / 100)) * aspect, narrow ? 620 : Infinity);
        const height = width / aspect;
        return { ...box, x: narrow ? (viewport.width - width) / viewport.width * 50 : box.x,
            y: narrow ? (viewport.height - height) / viewport.height * 50 : box.y, width: width / viewport.width * 100 };
    }
    if (!building || !worldIds.has(id))
        return box;
    const camera = sceneCamera(viewport, reference, building, car, profile);
    return { ...box,
        x: (camera.x + reference.width * box.x / 100 * camera.scale) / viewport.width * 100,
        y: (camera.y + reference.height * box.y / 100 * camera.scale) / viewport.height * 100,
        width: reference.width * box.width / viewport.width * camera.scale,
        ...(box.aspect ? {} : { height: reference.height * (box.height || 100) / viewport.height * camera.scale }),
    };
}
