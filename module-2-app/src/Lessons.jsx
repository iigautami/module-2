import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from "react";
import lessons from "./lessonsData.js";
import imageFrames from "./lessonImageFramesData.js";
import GameButton, { ArrowLeftIcon, ArrowRightIcon } from "./GameButton";
import { Header, Speaker, Illustration } from "./Shared";
import { useAudio, stopAudio } from "./audio";
const firstPersonLessonText = {
    "We keep the...\nClassroom Clean": "I keep the classroom clean",
    "I will keep my...\nMy hands and legs to myself": "I will keep my\nhands and feet to myself",
    "When we play...\nI wait for my turn": "When I play,\nI wait for my turn",
    "When we play...\nI include all my friends": "When I play,\nI include all my friends",
    "When we leave...\nI say “Goodbye!”": "When I leave,\nI say “Goodbye!”",
};
function displayLessonText(text) {
    let result = firstPersonLessonText[text] ?? text;
    result = result
        .replace(/\.{3,}|…+/g, "")
        .replace(/\bThankyou\b/gi, "Thank you")
        .replace(/\bI['’]m\b/gi, "I am")
        .replace(/\bI['’]ll\b/gi, "I will")
        .replace(/\bwe['’]re\b/gi, "we are")
        .replace(/\bwe['’]ll\b/gi, "we will")
        .replace(/[ \t]*\n[ \t]*/g, "\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
    const quotedPhrases = [];
    result = result.replace(/[“][^”]*[”]/g, phrase => {
        const token = `\uE000${quotedPhrases.length}\uE001`;
        quotedPhrases.push(phrase);
        return token;
    });
    result = result.replace(/\b[A-Z][A-Za-z]*(?:['’][A-Za-z]+)?\b/g, word => {
        if (word === "NOT")
            return word;
        if (/^I(?:['’][A-Za-z]+)?$/i.test(word))
            return `I${word.slice(1).toLowerCase()}`;
        return word.toLowerCase();
    });
    result = result
        .replace(/^([a-z])/, (_, letter) => letter.toUpperCase())
        .replace(/([.!?]\s+)([a-z])/g, (_, separator, letter) => separator + letter.toUpperCase());
    result = result.replace(/\uE000(\d+)\uE001/g, (_, index) => quotedPhrases[Number(index)]);
    return result.replace(/Thank (?=you\b)/gi, "Thank\u00a0");
}
function renderLessonText(text) {
    return text.split(/(\n|\bNOT\b|\b(?:Please|Thank[\s\u00a0]+you|Sorry|Excuse me|Hello|Okay|Goodbye)\b!?)/g).map((part, index) => {
        if (part === "\n")
            return _jsx("br", {}, index);
        if (part === "NOT")
            return _jsx("span", { className: "m2-lesson-not", children: part }, index);
        if (/^(?:Please|Thank[\s\u00a0]+you|Sorry|Excuse me|Hello|Okay|Goodbye)!?$/i.test(part))
            return _jsx("span", { className: "m2-lesson-polite-word", children: part }, index);
        return part;
    });
}
const decodedSlides = new Map();
function decodeSlide(src) {
    let promise = decodedSlides.get(src);
    if (!promise) {
        const image = new Image();
        image.decoding = "async";
        image.src = src;
        promise = image.decode().catch(error => { decodedSlides.delete(src); throw error; });
        decodedSlides.set(src, promise);
    }
    return promise;
}
function SlideImage({ page, label }) {
    const maskId = useId();
    const [state, setState] = useState("loading");
    useEffect(() => {
        let active = true;
        void decodeSlide(page.image).then(() => { if (active)
            setState("ready"); }, () => { if (active)
            setState("error"); });
        return () => { active = false; };
    }, [page.image]);
    const frame = imageFrames[page.id];
    const viewBox = frame.viewBox;
    const [x, y, width, height] = viewBox;
    // Apply the same rounded mask to every slide so image edges match the frame.
    const radius = width * .12;
    return _jsxs("div", { className: "lesson-image-panel m2-lesson-image", style: { "--m2-slide-aspect": `${width} / ${height}`, "--m2-slide-radius-y": `${(radius / height) * 100}%` }, "data-slide-image": page.id, "data-image-state": state, "aria-busy": state === "loading", children: [_jsxs("svg", { className: "m2-slide-art", viewBox: viewBox.join(" "), preserveAspectRatio: "xMidYMid meet", role: "img", "aria-label": label.replace(/\n/g, " "), children: [_jsx("defs", { children: _jsx("clipPath", { id: maskId, children: _jsx("rect", { x: x, y: y, width: width, height: height, rx: radius, ry: radius }) }) }), state === "ready" && _jsx("image", { href: page.image, width: frame.width, height: frame.height, clipPath: `url(#${maskId})` }, page.id)] }), state === "error" && _jsx("span", { className: "m2-sr-only", role: "status", children: "Image unavailable." })] });
}
export default function Lessons({ completed, onHome, onPlaceholder, onSectionComplete, onFinish }) {
    const [section, setSection] = useState(null);
    const [index, setIndex] = useState(0);
    const [finished, setFinished] = useState(false);
    const { speak } = useAudio();
    const pages = lessons.filter(p => p.section === section);
    const page = pages[index];
    const lessonText = page ? displayLessonText(page.text) : "";
    useEffect(() => { if (lessonText)
        speak(lessonText); return stopAudio; }, [lessonText]);
    useEffect(() => {
        const upcoming = section ? pages.slice(Math.max(0, index - 1), index + 3)
            : ["Classroom", "Social"].flatMap(s => lessons.filter(p => p.section === s).slice(0, 3));
        upcoming.forEach(p => { void decodeSlide(p.image).catch(() => { }); });
    }, [section, index]);
    const next = () => {
        if (index < pages.length - 1) {
            setIndex(index + 1);
            return;
        }
        onSectionComplete(section);
        if (section === "Classroom") {
            setSection(null);
            setIndex(0);
            return;
        }
        if (new Set([...completed, section]).size === 2)
            setFinished(true);
        setSection(null);
        setIndex(0);
    };
    if (finished)
        return _jsx("main", { className: "lesson-screen m2-lesson-page m2-lesson-completion", children: _jsxs("section", { className: "lesson-frame lesson-success m2-lesson-frame", children: [_jsx(GameButton, { className: "lesson-round-button lesson-back m2-back-button m2-warm-button", shape: "circle", "aria-label": "Back to module home", onClick: onHome, children: _jsx(ArrowLeftIcon, {}) }), _jsx(Speaker, { text: "Well done! You completed this lesson.", label: "Read this screen aloud", className: "lesson-round-button lesson-sound m2-warm-button" }), _jsx("img", { className: "lesson-success-child", src: "/assets/lesson-success.png", alt: "A child celebrating with a puppy" }), _jsxs("div", { className: "lesson-success-copy", children: [_jsx("img", { src: "/assets/lesson-success-star.png", alt: "" }), _jsxs("h1", { children: ["Well ", _jsx("span", { children: "done!" })] }), _jsx("p", { children: "You completed this lesson." })] }), _jsxs(GameButton, { className: "lesson-nav lesson-start-activities m2-warm-button", onClick: onFinish, children: ["Start Activities", _jsx(ArrowRightIcon, {})] })] }) });
    if (!section)
        return _jsxs("main", { className: "m2-page m2-lesson-select", children: [_jsx(Header, { layout: "selector", title: "", onHome: onHome, onPlaceholder: onPlaceholder }), _jsxs("section", { className: "m2-selector-panel", "aria-label": "Choose a manners lesson", children: [_jsx("div", { className: "m2-section-grid", children: ["Classroom", "Social"].map(s => _jsxs("button", { type: "button", className: "m2-section-card", onClick: () => { setSection(s); setIndex(0); }, children: [_jsx(Illustration, { className: `m2-section-illustration is-${s.toLowerCase()}`, src: lessons.find(p => p.section === s).image, alt: "" }), _jsxs("strong", { children: [s, " Manners"] }), _jsx("span", { children: completed.includes(s) ? "Completed · Read again" : "19 lesson pages" })] }, s)) }), completed.includes("Classroom") && _jsxs(GameButton, { className: "lesson-nav m2-primary m2-selector-start", onClick: onFinish, children: ["Start Activities ", _jsx(ArrowRightIcon, {})] })] })] });
    return _jsx("main", { className: "lesson-screen m2-lesson-page", "aria-label": `${section} Manners lesson`, children: _jsxs("div", { className: "lesson-frame m2-lesson-frame", children: [_jsx(Header, { layout: "lesson", speakerText: lessonText, title: `${section} Manners`, onHome: onHome, onPlaceholder: onPlaceholder, current: index + 1, total: pages.length, dots: false }), _jsxs("div", { className: "m2-lesson-content", children: [_jsxs("article", { className: `lesson-main lesson-welcome m2-lesson-card ${page.avoid ? "avoid" : "positive"}`, children: [_jsx(SlideImage, { page: page, label: lessonText }, page.id), _jsx("div", { className: "lesson-copy lesson-welcome-copy m2-lesson-copy", children: _jsx("h1", { children: renderLessonText(lessonText) }) })] }), _jsxs("nav", { className: "m2-lesson-nav", "aria-label": "Lesson navigation", children: [_jsxs(GameButton, { className: "lesson-nav lesson-previous m2-warm-button", disabled: index === 0, onClick: () => setIndex(index - 1), children: [_jsx(ArrowLeftIcon, {}), "Previous"] }), _jsxs(GameButton, { className: "lesson-nav lesson-next m2-warm-button", onClick: next, children: ["Next", _jsx(ArrowRightIcon, {})] })] })] })] }) });
}
