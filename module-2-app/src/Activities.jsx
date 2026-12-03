import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import GameButton, { ArrowRightIcon, RetryIcon } from "./GameButton";
import { Header, CompletionHeader, Prompt, Illustration } from "./Shared";
import { activities, fillQuestions, sortQuestions, yesnoQuestions, words, shuffle, scoreToStars } from "./content";
import { useAudio } from "./audio";
const positiveFeedback = ["Yay!", "Hurray!", "Great job!", "Awesome!", "You got it!", "Well done!", "Fantastic!", "That's right!", "Amazing!", "Good job!"];
const retryFeedback = ["Uh-oh!", "Oops!", "Not quite!", "Let's try again!", "Almost!", "Try once more.", "Hmm, let's try again."];
function pickFeedback(messages, current) {
    const available = messages.filter(message => message !== current);
    return available[Math.floor(Math.random() * available.length)] ?? messages[0];
}
function useDrag(onDrop) {
    const [drag, setDrag] = useState(null);
    const active = useRef(null);
    const origin = useRef({ x: 0, y: 0 });
    const captured = useRef(null);
    const callback = useRef(onDrop);
    callback.current = onDrop;
    const suppress = useRef(false);
    useEffect(() => {
        const clear = () => {
            const d = active.current;
            active.current = null;
            setDrag(null);
            document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
            if (d && captured.current?.hasPointerCapture(d.pointerId))
                captured.current.releasePointerCapture(d.pointerId);
            captured.current = null;
        };
        const cancel = () => { if (active.current?.moved)
            suppress.current = true; clear(); };
        const move = (event) => {
            if (!active.current || event.pointerId !== active.current.pointerId)
                return;
            // Recover if the mouse was released outside the browser window.
            if (event.buttons === 0) {
                cancel();
                return;
            }
            const moved = active.current.moved || Math.hypot(event.clientX - origin.current.x, event.clientY - origin.current.y) > 8;
            active.current = { ...active.current, x: event.clientX, y: event.clientY, moved };
            setDrag(active.current);
            document.querySelectorAll("[data-drop]").forEach(el => el.classList.toggle("drag-over", moved && el === document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-drop]")));
        };
        const finish = (event) => {
            const d = active.current;
            if (!d || event.pointerId !== d.pointerId)
                return;
            clear();
            if (!d.moved)
                return;
            suppress.current = true;
            const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-drop]")?.dataset.drop;
            if (target)
                callback.current(d.value, target);
        };
        const cancelledPointer = (event) => { if (event.pointerId === active.current?.pointerId)
            cancel(); };
        const visibility = () => { if (document.hidden)
            cancel(); };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", finish);
        window.addEventListener("pointercancel", cancelledPointer);
        window.addEventListener("lostpointercapture", cancelledPointer);
        window.addEventListener("blur", cancel);
        document.addEventListener("visibilitychange", visibility);
        return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", finish); window.removeEventListener("pointercancel", cancelledPointer); window.removeEventListener("lostpointercapture", cancelledPointer); window.removeEventListener("blur", cancel); document.removeEventListener("visibilitychange", visibility); clear(); };
    }, []);
    const start = (event, value, label, image) => {
        if (event.button !== 0 || !event.isPrimary || active.current)
            return false;
        suppress.current = false;
        origin.current = { x: event.clientX, y: event.clientY };
        active.current = { pointerId: event.pointerId, value, label, image, x: event.clientX, y: event.clientY, moved: false };
        captured.current = event.currentTarget;
        captured.current.setPointerCapture(event.pointerId);
        return true;
    };
    return { start, suppress, dragging: drag?.moved ? drag.value : null, ghost: drag?.moved ? _jsxs("div", { className: "m2-drag-ghost", "aria-hidden": "true", style: { left: drag.x, top: drag.y - 24 }, children: [drag.image && _jsx("img", { src: drag.image, alt: "" }), drag.label] }) : null };
}
function Result({ activity, outcome, onHome, onNext, onRetry }) {
    const { stars } = outcome;
    const message = stars === 3 ? "Amazing! You earned 3 stars." : stars === 2 ? "Well done! You earned 2 stars." : stars === 1 ? "Good try! You earned 1 star." : "Let us try again!";
    const { speak } = useAudio();
    useEffect(() => { if (activity === "sort")
        speak(message); }, []);
    return _jsxs("main", { className: "completion-page m2-result", children: [_jsx(CompletionHeader, { onBack: onHome }), _jsxs("section", { className: "completion-panel", children: [_jsx("h1", { children: stars > 0 ? "Activity Complete!" : "Let us try again!" }), _jsx("h2", { children: message }), _jsx("img", { className: "completion-stars", src: stars ? `/assets/completion-stars-${stars}.png` : "/assets/activity-card-stars-0.png", alt: `${stars} of 3 stars` }), _jsx("p", { children: activities[activity].name }), _jsxs("div", { className: "completion-actions", children: [(stars < 3 || activity !== "sort") && _jsxs(GameButton, { className: "completion-retry m2-warm-button", onClick: onRetry, "aria-label": "Try Again", children: [_jsx(RetryIcon, { className: "completion-retry-icon" }), _jsx("span", { className: "completion-retry-label", children: "Try Again" })] }), _jsxs(GameButton, { className: "completion-continue m2-warm-button", onClick: onNext, "aria-label": activity === "fill" ? "Back to activities" : "Next activity", children: [activity === "fill" ? "Activities" : "Next Activity", _jsx(ArrowRightIcon, {})] })] })] })] });
}
export default function Activities({ activity, onHome, onPlaceholder, onComplete, onNext }) {
    const [run, setRun] = useState(0);
    const [outcome, setOutcome] = useState(null);
    const finish = (correct, attempts) => {
        const result = { correct, attempts, stars: scoreToStars(correct, attempts) };
        setOutcome(result);
        onComplete(result);
    };
    if (outcome)
        return _jsx(Result, { activity: activity, outcome: outcome, onHome: onHome, onNext: onNext, onRetry: () => { setOutcome(null); setRun(run + 1); } });
    if (activity === "fill")
        return _jsx(FillUps, { onHome: onHome, onPlaceholder: onPlaceholder, onFinish: finish }, run);
    if (activity === "sort")
        return _jsx(Sorting, { retry: run > 0, onHome: onHome, onPlaceholder: onPlaceholder, onFinish: finish }, run);
    return _jsx(YesNo, { onHome: onHome, onPlaceholder: onPlaceholder, onFinish: finish }, run);
}
let previousFillOptionOrder;
function createFillOptionOrders() {
    let previous = previousFillOptionOrder;
    const orders = fillQuestions.map(() => {
        const options = shuffle(words);
        if (previous && options.every((word, index) => word === previous[index])) {
            options.push(options.shift());
        }
        previous = options;
        return options;
    });
    previousFillOptionOrder = previous;
    return orders;
}
function FillUps({ onHome, onPlaceholder, onFinish }) {
    const [index, setIndex] = useState(0);
    const [optionsByQuestion] = useState(createFillOptionOrders);
    const [selected, setSelected] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [feedbackText, setFeedbackText] = useState("");
    const previousFeedback = useRef(null);
    const attempts = useRef(0);
    const timer = useRef(undefined);
    const { speak } = useAudio();
    const question = fillQuestions[index];
    const showQuestion = (nextIndex) => {
        setIndex(nextIndex);
        setSelected(null);
        setFeedback(null);
        setFeedbackText("");
    };
    useEffect(() => { speak("What should I say now?"); return () => clearTimeout(timer.current); }, [index]);
    const answer = (word) => {
        if (feedback)
            return;
        attempts.current++;
        const correct = word === question.answer;
        const message = pickFeedback(correct ? positiveFeedback : retryFeedback, previousFeedback.current);
        previousFeedback.current = message;
        setFeedbackText(message);
        speak(message);
        setSelected(word);
        setFeedback(correct ? "good" : "bad");
        if (correct) {
            timer.current = setTimeout(() => {
                if (index === fillQuestions.length - 1)
                    onFinish(fillQuestions.length, attempts.current);
                else
                    showQuestion(index + 1);
            }, 1500);
        }
        else
            timer.current = setTimeout(() => { setFeedback(null); setSelected(null); }, 1500);
    };
    const drag = useDrag((word, target) => { if (target === "answer")
        answer(word); });
    return _jsxs("main", { className: `module-game m2-activity-page m2-fill-page ${drag.dragging !== null ? "m2-dragging" : ""}`, children: [_jsx(Header, { layout: "activity", activity: "fill", title: "Fill Ups", onHome: onHome, onPlaceholder: onPlaceholder, current: index + 1, total: 6 }), _jsxs("section", { className: "module-content m2-activity-content", children: [_jsx(Prompt, { text: "What should I say now?" }), _jsxs("section", { className: "m2-fill-layout", children: [_jsx("div", { className: "m2-words", "aria-label": "Word options", children: optionsByQuestion[index].map(word => _jsx("button", { type: "button", className: `character-option m2-word ${selected === word ? "is-selected" : ""} ${drag.dragging === word ? "is-dragging" : ""}`, disabled: feedback !== null, onPointerDown: e => { if (drag.start(e, word, word))
                                        setSelected(null); }, onClick: e => { if (e.detail === 0 || !drag.suppress.current)
                                        setSelected(word); }, "aria-pressed": selected === word, children: word }, word)) }), _jsxs("div", { className: "m2-fill-scene", children: [_jsx(Illustration, { className: "m2-fill-illustration", src: question.image, alt: question.description }), _jsxs("div", { className: "m2-answer-row", children: [feedback && _jsx("span", { className: `m2-answer-feedback is-${feedback}`, role: "status", "aria-live": "polite", children: feedbackText }), _jsx("button", { type: "button", className: "m2-answer-slot", "data-drop": "answer", onClick: () => { if (selected && !feedback)
                                                    answer(selected); }, "aria-label": selected && !feedback ? `Place ${selected} in the answer slot` : "Answer slot", children: selected || "Drop here" })] })] })] }), drag.ghost] })] });
}
function Sorting({ retry, onHome, onPlaceholder, onFinish }) {
    const [items] = useState(() => retry ? shuffle(sortQuestions) : sortQuestions);
    const [placed, setPlaced] = useState([]);
    const [selected, setSelected] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [feedbackText, setFeedbackText] = useState("");
    const previousFeedback = useRef(null);
    const attempts = useRef(0), placedRef = useRef([]), placementHistory = useRef([]), busy = useRef(false);
    const timer = useRef(undefined);
    const { speak } = useAudio();
    useEffect(() => { const t = setTimeout(() => speak("Put each picture in the right bucket."), 500); return () => { clearTimeout(t); clearTimeout(timer.current); }; }, []);
    const answer = (id, bucket) => {
        if (busy.current || placedRef.current.includes(id))
            return;
        attempts.current++;
        const good = sortQuestions[id].good === (bucket === "good");
        const message = pickFeedback(good ? positiveFeedback : retryFeedback, previousFeedback.current);
        previousFeedback.current = message;
        setFeedbackText(message);
        speak(message);
        busy.current = true;
        setFeedback({ bucket, good });
        setSelected(null);
        if (good) {
            placedRef.current = [...placedRef.current, id];
            placementHistory.current.push(id);
            setPlaced(placedRef.current);
        }
        timer.current = setTimeout(() => {
            setFeedback(null);
            busy.current = false;
            if (placedRef.current.length === 6)
                onFinish(6, attempts.current);
        }, 1500);
    };
    const previous = () => {
        if (busy.current || placementHistory.current.length === 0)
            return;
        const last = placementHistory.current.pop();
        placedRef.current = placedRef.current.filter(id => id !== last);
        setPlaced(placedRef.current);
        setFeedback(null);
    };
    const drag = useDrag((value, bucket) => answer(Number(value), bucket));
    const renderCard = (item) => _jsx("article", { className: `m2-sort-card ${selected === item.id ? "selected" : ""} ${placed.includes(item.id) ? "placed" : ""}`, children: _jsxs("button", { type: "button", className: "m2-sort-picture", "aria-label": `Select ${item.text}`, disabled: placed.includes(item.id), "aria-pressed": selected === item.id, onPointerDown: e => { if (!busy.current && drag.start(e, String(item.id), item.text, item.image))
                setSelected(null); }, onClick: e => { if ((e.detail === 0 || !drag.suppress.current) && !busy.current)
                setSelected(item.id); }, children: [_jsx(Illustration, { src: item.image, alt: "" }), _jsx("span", { className: "m2-sort-caption", children: item.text })] }) }, item.id);
    return _jsxs("main", { className: `module-game m2-activity-page m2-sort-page ${drag.dragging !== null ? "m2-dragging" : ""}`, children: [_jsx(Header, { layout: "activity", activity: "sort", title: "Sorting Bucket", onHome: onHome, onPlaceholder: onPlaceholder, current: placed.length, total: 6 }), _jsxs("section", { className: "module-content m2-activity-content", children: [_jsx(Prompt, { text: "Put each picture in the right bucket." }), _jsx("p", { className: `m2-feedback m2-sort-feedback ${feedback ? feedback.good ? "is-good" : "is-bad" : "is-empty"}`, role: "status", "aria-live": "polite", children: feedback ? feedbackText : "" }), _jsxs("div", { className: "m2-sort-layout", children: [_jsx("section", { className: "m2-sort-trays", "aria-label": "Pictures to sort", children: [items.slice(0, 3), items.slice(3)].map((group, groupIndex) => _jsx("div", { className: `m2-sort-tray m2-sort-tray-${groupIndex === 0 ? "left" : "right"}`, children: group.map(renderCard) }, groupIndex)) }), _jsx("div", { className: "m2-buckets", children: ["good", "bad"].map(bucket => _jsxs("button", { type: "button", className: `m2-bucket ${feedback?.bucket === bucket ? feedback.good ? "good-feedback" : "bad-feedback" : ""}`, "data-drop": bucket, "aria-label": `${bucket === "good" ? "Good" : "Bad"} Manner bucket`, onClick: () => { if (selected !== null)
                                        answer(selected, bucket);
                                    else
                                        speak(bucket === "good" ? "Good Manner" : "Bad Manner"); }, children: [_jsx("span", { className: "m2-bucket-label", children: bucket === "good" ? "Good Manner" : "Bad Manner" }), _jsxs("picture", { children: [_jsx("source", { media: "(max-aspect-ratio: 6/5)", srcSet: `/module2/module2_activities/sortingbucket/image ${bucket === "good" ? 86 : 87}.png` }), _jsx("img", { src: `/module2/module2_activities/sortingbucket/image ${bucket === "good" ? 89 : 88}.png`, alt: "", draggable: false })] })] }, bucket)) })] }), drag.ghost] })] });
}
function YesNo({ onHome, onPlaceholder, onFinish }) {
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState(() => yesnoQuestions.map(() => null));
    const [feedback, setFeedback] = useState(null);
    const [feedbackText, setFeedbackText] = useState("");
    const previousFeedback = useRef(null);
    const attempts = useRef(0), busy = useRef(false);
    const timer = useRef(undefined);
    const { speak } = useAudio();
    const question = yesnoQuestions[index];
    const showQuestion = (nextIndex) => {
        setIndex(nextIndex);
        setFeedback(answers[nextIndex] !== null ? "good" : null);
    };
    useEffect(() => { speak(`Is this good manner? ${question.text}`); return () => clearTimeout(timer.current); }, [index]);
    const answer = (yes) => {
        if (busy.current || answers[index] !== null)
            return;
        busy.current = true;
        attempts.current++;
        const correct = yes === question.good;
        const message = pickFeedback(correct ? positiveFeedback : retryFeedback, previousFeedback.current);
        previousFeedback.current = message;
        setFeedbackText(message);
        speak(message);
        setFeedback(correct ? "good" : "bad");
        timer.current = setTimeout(() => {
            busy.current = false;
            if (correct) {
                setAnswers(previous => previous.map((answer, i) => i === index ? yes : answer));
                if (index === yesnoQuestions.length - 1)
                    onFinish(yesnoQuestions.length, attempts.current);
                else {
                    setFeedback(null);
                    setIndex(index + 1);
                }
            }
            else
                setFeedback(null);
        }, 1500);
    };
    return _jsxs("main", { className: "module-game m2-activity-page m2-yesno-page", children: [_jsx(Header, { layout: "activity", activity: "yesno", title: "Yes / No", onHome: onHome, onPlaceholder: onPlaceholder, current: index + 1, total: 10 }), _jsxs("section", { className: "module-content m2-activity-content", children: [_jsx(Prompt, { text: "Is this good manner?" }), _jsxs("div", { className: `m2-yesno-card ${feedback || ""}`, children: [_jsx("div", { className: "m2-yesno-scene", children: _jsx(Illustration, { src: question.image, alt: "" }) }), _jsx("div", { className: "m2-description", children: _jsx("strong", { children: question.text }) })] }), feedback && _jsx("p", { className: `m2-feedback m2-yesno-feedback is-${feedback}`, role: "status", "aria-live": "polite", children: feedbackText }), _jsxs("div", { className: "m2-yesno-buttons", children: [_jsx(GameButton, { className: "m2-yes", disabled: feedback !== null || answers[index] !== null, onClick: () => answer(true), children: _jsx("span", { children: "YES" }) }), _jsx(GameButton, { variant: "red", disabled: feedback !== null || answers[index] !== null, onClick: () => answer(false), children: _jsx("span", { children: "NO" }) })] })] })] });
}
