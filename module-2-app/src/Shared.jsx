import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import GameButton, { ArrowLeftIcon, SpeakerIcon } from "./GameButton";
import { AUDIO_ENABLED, useAudio } from "./audio";
export function Speaker({ text, label = "Read aloud", className = "m2-speaker" }) {
    const { speak } = useAudio();
    return _jsx(GameButton, { shape: "circle", className: className, "data-speaker": true, "aria-label": label, "aria-disabled": !AUDIO_ENABLED, title: !AUDIO_ENABLED ? "Audio is off for now" : label, onClick: () => speak(text), children: _jsx(SpeakerIcon, {}) });
}
export function Header({ onHome, onPlaceholder, title, speakerText, current, total, dots = true, layout = "standard", activity }) {
    if (layout === "activity")
        return _jsxs("header", { className: "module-header m2-activity-header", "data-header": "activity", children: [_jsx("div", { className: "m2-activity-tools", children: _jsx(GameButton, { shape: "circle", className: "module-home m2-back-button m2-warm-button", "aria-label": "Back to home", title: "Back to home", onClick: onHome, children: _jsx(ArrowLeftIcon, {}) }) }), _jsx("div", { className: "module-brand", children: "NeuroNest" }), _jsx("div", { className: "module-name", children: "Manners" }), _jsx("div", { className: "module-activity-name", children: title }), _jsxs("div", { className: "module-progress", "data-total": total, "aria-label": `${current} of ${total}`, children: [dots && _jsx("div", { className: "progress-dots", "aria-hidden": "true", children: Array.from({ length: total || 0 }, (_, i) => _jsx("span", { className: i < (current || 0) ? "is-complete" : "" }, i)) }), _jsxs("strong", { children: [current, " / ", total] })] })] });
    if (layout === "lesson")
        return _jsxs("header", { className: "m2-lesson-controls", "data-header": "lesson", children: [_jsx(GameButton, { shape: "circle", className: "lesson-round-button lesson-back m2-back-button m2-warm-button", "aria-label": "Back to home", onClick: onHome, children: _jsx(ArrowLeftIcon, {}) }), _jsxs("strong", { className: "lesson-counter", "aria-label": `${current} of ${total}`, children: [current, " / ", total] }), _jsx(Speaker, { text: speakerText || title, label: "Read this slide aloud", className: "lesson-round-button lesson-sound m2-warm-button" })] });
    return _jsxs("header", { className: "m2-header m2-header--standard", "data-header": "standard", children: [_jsx(GameButton, { shape: "circle", className: "m2-home-button m2-back-button", "aria-label": "Back to module home", onClick: onHome, children: _jsx(ArrowLeftIcon, {}) }), _jsxs("div", { className: "m2-brand-group", children: [_jsx("div", { className: "m2-brand", children: "NeuroNest" }), _jsx("span", { className: "m2-module", children: "Manners" })] }), title && _jsx("div", { className: "m2-heading", children: _jsx("span", { children: title }) }), _jsx(Speaker, { text: title, label: "Read this screen aloud", className: "m2-speaker" })] });
}
export function CompletionHeader({ onBack }) {
    return _jsxs("header", { className: "completion-header m2-completion-header", "data-header": "completion", children: [_jsx(GameButton, { className: "module-home m2-back-button m2-warm-button", shape: "circle", "aria-label": "Back to module home", onClick: onBack, children: _jsx(ArrowLeftIcon, {}) }), _jsxs("div", { className: "completion-brand", children: ["NeuroNest ", _jsx("span", { className: "completion-heart" })] }), _jsx("div", { className: "completion-module", children: "Manners" }), _jsx("div", { className: "completion-status", children: "Completed" })] });
}
export function Prompt({ text, children }) {
    return _jsxs("div", { className: "module-prompt", children: [_jsx(Speaker, { text: text, label: "Read this instruction aloud", className: "prompt-speaker m2-warm-button" }), _jsx("div", { children: text }), children] });
}
export function Badge({ src, className = "", style }) {
    // Circular clipping hides exterior pixels without modifying the supplied artwork.
    return _jsx("span", { className: `m2-badge ${className}`, style: style, children: _jsx("img", { src: src, alt: "", draggable: false }) });
}
// All learner-facing illustrations share one border-free clipping surface.
export function Illustration({ src, alt, className = "", clipPath }) {
    return _jsx("div", { className: `m2-artwork ${className}`.trim(), children: _jsx("img", { src: src, alt: alt, draggable: false, style: clipPath ? { clipPath } : undefined }) });
}
