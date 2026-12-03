import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import GameButton, { ArrowRightIcon, CloseIcon, HomeIcon, LockIcon, SpeakerIcon } from "./GameButton";
import LearningBuilding from "./LearningBuilding";
import { Badge, Illustration } from "./Shared";
import { activities } from "./content";
import moduleCardContent from "./module-card-contentData.js";
import { fitSceneBox } from "./responsiveScene";
import { useAudio } from "./audio";
import originalLayout from "./module1SceneData.js";
import { initialGeometry } from "./buildingGeometry";
const reference = { width: 1440, height: 900 };
// Keep the original ground, car and scenery composition. Adapt the building's
// footprint to the wider Manners artwork, keeping its steps on the same ground.
const layout = { ...originalLayout,
    building: { x: 12, y: 23.4, width: 36.5, aspect: 210 / 215 },
    card: originalLayout.card,
};
const styleFor = (box) => ({ left: `${box.x}%`, top: `${box.y}%`, width: `${box.width}%`, height: box.aspect ? "auto" : `${box.height}%`, aspectRatio: box.aspect });
const layers = {
    clouds: { source: "clouds.png", wide: "01-clouds-wide.png", className: "scenery-clouds" },
    hills: { source: "distant-landscape.png", wide: "02-distant-landscape-wide.png", className: "scenery-hills" },
    ground: { source: "ground-trees-fence.png", wide: "03-ground-trees-wide.png", className: "ground" },
    foliage: { source: "foreground-plants.png", wide: "04-foreground-plants-wide.png", className: "scenery-foreground" },
};
function sceneryStyle(id, size, landscapeIntro = false) {
    // Same world-space cover and side extensions as Module 1's LayoutEditor.
    const box = fitSceneBox(id, layout[id], size, reference, layout.building, layout.car, landscapeIntro ? "landscape" : undefined);
    const areaWidth = size.width * box.width / 100, areaHeight = size.height * (box.height || 100) / 100;
    const scale = Math.max(areaWidth / 1448, areaHeight / 1086);
    const imageWidth = 1448 * scale, imageHeight = 1086 * scale;
    const originalLeft = size.width * box.x / 100, left = Math.min(0, originalLeft);
    const right = Math.max(size.width, originalLeft + areaWidth);
    let top = size.height * box.y / 100;
    if (id === "foliage")
        top += Math.max(0, size.height - (top + areaHeight)) + Math.min(24, Math.max(12, size.height * .025));
    const imageLeft = originalLeft - left + (areaWidth - imageWidth) * (box.cropX ?? 50) / 100;
    const imageTop = (areaHeight - imageHeight) * (box.cropY ?? 100) / 100;
    return { position: "absolute", left, top, width: right - left, height: id === "ground" ? Math.max(areaHeight, size.height - top) : areaHeight,
        backgroundImage: `url('/assets/${layers[id].source}')`, backgroundSize: `${imageWidth}px ${imageHeight}px`, backgroundPosition: `${imageLeft}px ${imageTop}px`, backgroundRepeat: "no-repeat",
        "--scene-wide-image": `url('/assets/${layers[id].wide}')`, "--scene-edge-blend": "0px", "--scene-image-width": `${imageWidth}px`, "--scene-image-height": `${imageHeight}px`, "--scene-image-left": `${imageLeft}px`, "--scene-image-top": `${imageTop}px`,
    };
}
export default function HomeScene({ selected, activityUnlocked, stars, classroomJustCompleted, onSelect, onClose, onStart }) {
    const [geometry] = useState(initialGeometry);
    const { speak } = useAudio();
    const stageRef = useRef(null);
    const [size, setSize] = useState({ width: innerWidth, height: innerHeight });
    useEffect(() => {
        const node = stageRef.current;
        if (!node)
            return;
        const observer = new ResizeObserver(() => { const b = node.getBoundingClientRect(); setSize({ width: b.width, height: b.height }); });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);
    const narrow = size.width / size.height <= 1.2;
    const landscapeIntro = selected === null && innerWidth > innerHeight;
    const building = fitSceneBox("building", layout.building, size, reference, layout.building, layout.car, landscapeIntro ? "landscape" : undefined);
    const car = fitSceneBox("car", layout.car, size, reference, layout.building, layout.car, landscapeIntro ? "landscape" : undefined);
    // Use the same desktop/tablet card profile switch as Module 1 LayoutEditor.
    const cardSpec = size.width <= 1180 || size.width / size.height <= 1.45
        ? { ...layout.card, x: 55, y: 20, width: 42 } : layout.card;
    const card = fitSceneBox("card", cardSpec, size, reference, layout.building, layout.car, landscapeIntro ? "landscape" : undefined);
    const lesson = selected === "lesson", defaultCard = landscapeIntro;
    const item = selected && selected !== "lesson" ? activities[selected] : null;
    const detailCard = selected !== null;
    const locked = item ? !activityUnlocked[selected] : false;
    const cardImage = lesson ? "/assets/mascot-lesson-card.png" : item?.image;
    const prerequisite = selected === "sort" ? "Finish Yes / No" : selected === "fill" ? "Finish Sorting Bucket" : "Complete Classroom Manners";
    const description = lesson ? "Explore Classroom Manners and Social Manners." : !item ? "" : locked ? `${prerequisite} to unlock this activity.` : classroomJustCompleted ? "Great job! You finished Classroom Manners. Start your first activity, or choose Social Manners from the lesson door." : item.description;
    return _jsx("main", { className: "m2-overview layout-workspace", children: _jsxs("section", { ref: stageRef, className: `game-stage${detailCard ? " has-card" : ""}`, "aria-label": "Manners learning adventure", children: [_jsx(GameButton, { className: "module-overview-home", shape: "circle", variant: "blue", "aria-label": "Back to module home", onClick: onClose, children: _jsx(HomeIcon, {}) }), _jsx("div", { className: "sky" }), ["clouds", "hills", "ground"].map(id => _jsx("div", { "aria-hidden": "true", className: `scenery ${layers[id].className}`, style: sceneryStyle(id, size, landscapeIntro), children: id === "ground" && _jsx("div", { className: "ground-fill", children: Array.from({ length: 16 }, (_, i) => _jsx("span", {}, i)) }) }, id)), _jsx("div", { className: "m2-overview-building", style: styleFor(building), inert: narrow && detailCard, children: _jsx(LearningBuilding, { selected: selected, unlocked: { yesno: activityUnlocked.yesno, sort: activityUnlocked.sort, fill: activityUnlocked.fill }, stars: stars, onSelect: onSelect, geometry: geometry }) }), _jsx("img", { className: "car-static", style: { ...styleFor(car), height: "auto" }, src: "/assets/car.png", alt: "Mascot waving from a blue car" }), defaultCard && _jsxs("aside", { className: "m2-module-intro", style: { left: `${card.x}%`, top: "50%", width: `${card.width}%` }, "aria-labelledby": "m2-module-intro-title", children: [_jsx("h1", { id: "m2-module-intro-title", children: moduleCardContent.title }), _jsx(Illustration, { className: "m2-intro-art", src: moduleCardContent.image, alt: moduleCardContent.alt }), _jsx("p", { children: moduleCardContent.description })] }), detailCard && _jsxs("aside", { className: "lesson-card m2-overview-card", style: { ...styleFor(card), top: "50%" }, role: narrow ? "dialog" : undefined, "aria-modal": narrow || undefined, "aria-label": lesson ? "Manners lesson card" : `${item.name} activity card`, children: [_jsx("div", { className: "lesson-art m2-overview-card-rim", children: _jsxs("div", { className: "card-body m2-overview-card-body", children: [detailCard && item && _jsx("div", { className: "m2-overview-card-stars", children: _jsx("img", { src: `/assets/activity-card-stars-${stars[selected]}.png`, alt: `${stars[selected]} of 3 stars` }) }), _jsxs("div", { className: `m2-overview-title ${lesson ? "is-lesson" : ""}`, children: [detailCard && item && _jsx(Badge, { src: item.badge, className: "m2-overview-title-badge" }), _jsx("h1", { children: _jsx("span", { children: lesson ? "Lesson\u00a0\u00a0" : item.name }) })] }), cardImage ? _jsx(Illustration, { className: "card-illustration m2-overview-illustration", src: cardImage, alt: lesson ? "Mascot reading a book" : "Mascot completing an activity" }) : _jsx("div", { className: "card-illustration m2-artwork m2-overview-illustration m2-overview-illustration-empty", "aria-hidden": "true" }), _jsxs("div", { className: "card-description m2-overview-description", children: [_jsxs("p", { children: [description, _jsx("br", {}), locked ? "Complete the previous step to continue your journey." : "Press Start when you are ready to begin."] }), _jsx(GameButton, { className: "card-speaker-button m2-overview-card-speaker", shape: "circle", variant: "blue", "aria-label": "Read this card aloud", "aria-disabled": "true", title: "Audio is off for now", children: _jsx(SpeakerIcon, {}) })] }), _jsx("div", { className: "m2-overview-button-space", "aria-hidden": "true" })] }) }), _jsx(GameButton, { className: `start-button m2-overview-start ${locked ? "is-locked" : ""}`, variant: locked ? "red" : "blue", "aria-label": locked ? prerequisite : lesson ? "Let us Learn" : "Let us Play", disabled: locked, onClick: onStart, children: locked ? _jsxs(_Fragment, { children: [_jsx("span", { children: "Locked" }), _jsx(LockIcon, {})] }) : _jsxs(_Fragment, { children: [_jsx("span", { children: "Start" }), _jsx(ArrowRightIcon, {})] }) }), _jsx(GameButton, { className: "close-button m2-overview-close", shape: "circle", variant: "red", "aria-label": "Close activity card", onClick: onClose, children: _jsx(CloseIcon, {}) })] }), _jsx("div", { className: "scenery scenery-foreground", style: sceneryStyle("foliage", size, landscapeIntro), "aria-hidden": "true" })] }) });
}
