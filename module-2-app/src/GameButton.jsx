import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function GameButton({ children, className = "", shape = "pill", type = "button", variant = "purple", ...props }) {
    return (_jsx("button", { className: `game-button game-button--${variant} game-button--${shape} ${className}`.trim(), type: type, ...props, children: children }));
}
export function ArrowLeftIcon({ className = "" }) {
    return (_jsx("svg", { className: `game-button__icon game-button__arrow ${className}`.trim(), viewBox: "0 0 32 32", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: "M27 16H5.5M14 7.5L5.5 16L14 24.5" }) }));
}
export function ArrowRightIcon({ className = "" }) {
    return (_jsx("svg", { className: `game-button__icon game-button__arrow ${className}`.trim(), viewBox: "0 0 32 32", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: "M5 16H26.5M18 7.5L26.5 16L18 24.5" }) }));
}
export function CloseIcon({ className = "" }) {
    return (_jsx("svg", { className: `game-button__icon ${className}`.trim(), viewBox: "0 0 32 32", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: "M8 8L24 24M24 8L8 24" }) }));
}
export function HomeIcon({ className = "" }) {
    return (_jsx("svg", { className: `game-button__icon ${className}`.trim(), viewBox: "0 0 32 32", fill: "currentColor", "aria-hidden": "true", children: _jsx("path", { style: { stroke: "none" }, d: "M14.7 4.7a2 2 0 0 1 2.6 0l11 9.5a1.5 1.5 0 0 1-1 2.6H25V26a2 2 0 0 1-2 2h-4v-8h-6v8H9a2 2 0 0 1-2-2v-9.2H4.7a1.5 1.5 0 0 1-1-2.6Z" }) }));
}
export function LockIcon({ className = "" }) {
    return (_jsxs("svg", { className: `game-button__icon ${className}`.trim(), viewBox: "0 0 32 32", fill: "none", "aria-hidden": "true", children: [_jsx("rect", { x: "7", y: "14", width: "18", height: "14", rx: "3" }), _jsx("path", { d: "M11 14V10C11 7.2 13.2 5 16 5C18.8 5 21 7.2 21 10V14" }), _jsx("path", { d: "M16 20V23" })] }));
}
export function SpeakerIcon({ className = "" }) {
    return (_jsxs("svg", { className: `game-button__icon ${className}`.trim(), viewBox: "0 0 32 32", fill: "none", "aria-hidden": "true", children: [_jsx("path", { className: "game-button__speaker-body", d: "M5 13V19H10L17 25V7L10 13H5Z" }), _jsx("path", { d: "M21 12C22.7 14.2 22.7 17.8 21 20M24.5 8.5C28.5 12.7 28.5 19.3 24.5 23.5" })] }));
}
export function RetryIcon({ className = "" }) {
    return (_jsx("svg", { className: `game-button__icon game-button__arrow ${className}`.trim(), viewBox: "0 0 32 32", fill: "none", "aria-hidden": "true", children: _jsx("path", { d: "M7 10A10.5 10.5 0 1 1 5.5 20M7 3.5V11H14.5" }) }));
}
