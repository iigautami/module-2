import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import HomeScene from "./HomeScene";
import Lessons from "./Lessons";
import Activities from "./Activities";
import GameButton, { ArrowLeftIcon } from "./GameButton";
import { AUDIO_ENABLED, AudioContext, readAloud, stopAudio } from "./audio";
const activityIds = ["yesno", "sort", "fill"];
const empty = { sections: [], completedActivities: [], stars: { fill: 0, sort: 0, yesno: 0 }, accuracy: {} };
function load() {
    try {
        const value = JSON.parse(localStorage.getItem("neuronest-manners-v1") || "null");
        const savedSections = JSON.parse(localStorage.getItem("neuronest-manners-lesson-completions-v2") || "[]");
        const sections = Array.isArray(savedSections) ? [...new Set(savedSections.filter((v) => ["Classroom", "Social"].includes(v)))] : [];
        const stars = Object.fromEntries(activityIds.map(id => [id, Math.max(0, Math.min(3, Number(value?.stars?.[id]) || 0))]));
        const completedActivities = Array.isArray(value?.completedActivities)
            ? [...new Set(value.completedActivities.filter((id) => activityIds.includes(id)))]
            : activityIds.filter(id => stars[id] > 0);
        return { sections, completedActivities, stars, accuracy: value?.accuracy || {} };
    }
    catch {
        return empty;
    }
}
export default function App() {
    const [progress, setProgress] = useState(load);
    const [screen, setScreen] = useState("home");
    const [selected, setSelected] = useState(null);
    const [classroomJustCompleted, setClassroomJustCompleted] = useState(false);
    const [muted, setMuted] = useState(false);
    const unlocked = progress.sections.includes("Classroom");
    const activityUnlocked = {
        yesno: unlocked,
        sort: unlocked && progress.completedActivities.includes("yesno"),
        fill: unlocked && progress.completedActivities.includes("sort"),
    };
    useEffect(() => { try {
        localStorage.setItem("neuronest-manners-v1", JSON.stringify(progress));
        localStorage.setItem("neuronest-manners-lesson-completions-v2", JSON.stringify(progress.sections));
    }
    catch { } }, [progress]);
    useEffect(() => { stopAudio(); return stopAudio; }, []);
    useEffect(() => stopAudio, [screen]);
    const speak = (text) => { if (AUDIO_ENABLED && !muted)
        readAloud(text); };
    const home = () => setScreen("home");
    const placeholder = () => setScreen("placeholder");
    const lesson = selected === "lesson";
    const launch = () => { if (lesson || !unlocked)
        setScreen("lessons");
    else if (selected && activityUnlocked[selected])
        setScreen(selected); };
    return _jsx(AudioContext.Provider, { value: { muted, speak, toggle: () => { if (AUDIO_ENABLED) {
                stopAudio();
                setMuted(!muted);
            } } }, children: screen === "lessons" ? _jsx(Lessons, { completed: progress.sections, onHome: home, onPlaceholder: placeholder, onSectionComplete: section => { setProgress(p => ({ ...p, sections: [...new Set([...p.sections, section])] })); if (section === "Classroom")
                setClassroomJustCompleted(true); }, onFinish: () => { setClassroomJustCompleted(false); setSelected("yesno"); home(); } })
            : screen === "placeholder" ? _jsxs("main", { className: "m2-page m2-placeholder-page", children: [_jsxs("header", { className: "m2-header m2-header--standard", children: [_jsx(GameButton, { shape: "circle", className: "m2-home-button m2-back-button", "aria-label": "Back to home", onClick: home, children: _jsx(ArrowLeftIcon, {}) }), _jsxs("div", { className: "m2-brand-group", children: [_jsx("div", { className: "m2-brand", children: "NeuroNest" }), _jsx("span", { className: "m2-module", children: "Manners" })] })] }), _jsxs("section", { className: "m2-placeholder-card", children: [_jsx("h1", { children: "Coming Soon" }), _jsx("p", { children: "This page is a placeholder for now." })] })] })
                : screen !== "home" ? _jsx(Activities, { activity: screen, onHome: home, onPlaceholder: placeholder, onComplete: result => setProgress(p => ({ ...p, completedActivities: [...new Set([...p.completedActivities, screen])], stars: { ...p.stars, [screen]: result.stars }, accuracy: { ...p.accuracy, [screen]: result.correct / result.attempts } })), onNext: () => {
                        const next = { yesno: "sort", sort: "fill", fill: "fill" };
                        setSelected(next[screen]);
                        home();
                    } }, screen)
                    : _jsx(HomeScene, { selected: selected, activityUnlocked: activityUnlocked, stars: progress.stars, classroomJustCompleted: classroomJustCompleted, onSelect: id => { setClassroomJustCompleted(false); setSelected(id); }, onClose: () => setSelected(null), onStart: () => { setClassroomJustCompleted(false); launch(); } }) });
}
