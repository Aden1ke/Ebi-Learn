import { useEffect, useRef, useState } from "react";
import data from "./data/concepts.json";
import "./App.css";

const { meta, concepts } = data;
const PAIR_TYPES = [
    "Child and elder",
    "Friends",
    "Couple",
    "Other family",
    "Language swap",
];

// Plays a recorded clip from /audio/<file>-<lang>.mp3 (.m4a or .ogg also work).
// If the clip is missing, English falls back to the device voice; other languages say so.
function AudioButton({ file, lang, text, label }) {
    const [note, setNote] = useState("");

    function play() {
        setNote("");
        let handled = false;
        const fallback = () => {
            if (handled) return;
            handled = true;
            if (lang === "en" && "speechSynthesis" in window) {
                const voice = new SpeechSynthesisUtterance(text);
                voice.lang = "en-GB";
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(voice);
            } else {
                setNote("Audio not recorded yet.");
            }
        };
        // try .mp3 first, then .m4a (phone recorders usually save .m4a), then the fallback
        const types = ["mp3", "m4a", "ogg", "opus"];
        const tryType = (i) => {
            if (i >= types.length) {
                fallback();
                return;
            }
            const clip = new Audio(`/audio/${file}-${lang}.${types[i]}`);
            let moved = false;
            const next = () => {
                if (moved) return;
                moved = true;
                tryType(i + 1);
            };
            clip.onerror = next;
            clip.play().catch(next);
        };
        tryType(0);
    }

    return (
        <div className="audio">
            <button type="button" className="btn btn-audio" onClick={play}>
                <span aria-hidden="true">🔊</span> {label}
            </button>
            {note && (
                <p className="note" role="status">
                    {note}
                </p>
            )}
        </div>
    );
}

// Optional: record the explanation and play it back. Stays in the phone's memory only.
function Recorder() {
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");
    const recorderRef = useRef(null);
    const streamRef = useRef(null);
    const urlRef = useRef("");

    useEffect(
        () => () => {
            if (
                recorderRef.current &&
                recorderRef.current.state === "recording"
            )
                recorderRef.current.stop();
            if (streamRef.current)
                streamRef.current.getTracks().forEach((t) => t.stop());
            if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        },
        []
    );

    async function start() {
        if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") {
            setStatus("error");
            setMessage(
                "Recording is not available on this device. You can still teach out loud."
            );
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            streamRef.current = stream;
            const recorder = new MediaRecorder(stream);
            const chunks = [];
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };
            recorder.onstop = () => {
                if (urlRef.current) URL.revokeObjectURL(urlRef.current);
                urlRef.current = URL.createObjectURL(
                    new Blob(chunks, {
                        type: recorder.mimeType || "audio/webm",
                    })
                );
                stream.getTracks().forEach((t) => t.stop());
                setStatus("ready");
                setMessage("Recorded. Press Play to listen.");
            };
            recorderRef.current = recorder;
            recorder.start();
            setStatus("recording");
            setMessage("Recording. Speak now.");
        } catch {
            setStatus("error");
            setMessage(
                "The microphone is not allowed. You can still teach out loud."
            );
        }
    }

    function stop() {
        if (recorderRef.current && recorderRef.current.state === "recording")
            recorderRef.current.stop();
    }

    function play() {
        if (urlRef.current)
            new Audio(urlRef.current)
                .play()
                .catch(() => setMessage("Could not play the recording."));
    }

    return (
        <div className="card">
            <p className="label">Optional: record yourself</p>
            <div className="stack">
                {status !== "recording" && (
                    <button
                        type="button"
                        className="btn btn-audio"
                        onClick={start}
                    >
                        <span aria-hidden="true">🎙</span>{" "}
                        {status === "ready"
                            ? "Record again"
                            : "Record my explanation"}
                    </button>
                )}
                {status === "recording" && (
                    <button
                        type="button"
                        className="btn btn-audio"
                        onClick={stop}
                    >
                        <span aria-hidden="true">⏹</span> Stop
                    </button>
                )}
                {status === "ready" && (
                    <button
                        type="button"
                        className="btn btn-audio"
                        onClick={play}
                    >
                        <span aria-hidden="true">▶</span> Play it back
                    </button>
                )}
            </div>
            {message && (
                <p className="note" role="status">
                    {message}
                </p>
            )}
        </div>
    );
}

function Progress({ index, inRevisit }) {
    return (
        <p className="progress">
            {inRevisit
                ? "Revisit"
                : `Concept ${index + 1} of ${concepts.length}`}
        </p>
    );
}

function Home({ onStart, onAbout }) {
    return (
        <div className="screen">
            <h1>{meta.appName}</h1>
            <p className="lead">
                Learn a short lesson in English. Teach it back in{" "}
                {meta.homeLanguage}. Learn together.
            </p>
            <div className="big-emoji" aria-hidden="true">
                🌱
            </div>
            <button type="button" className="btn btn-primary" onClick={onStart}>
                Start
            </button>
            <button type="button" className="btn btn-quiet" onClick={onAbout}>
                About and credits
            </button>
        </div>
    );
}

function Setup({
    pairType,
    setPairType,
    partnerA,
    setPartnerA,
    partnerB,
    setPartnerB,
    onContinue,
    onBack,
}) {
    return (
        <div className="screen">
            <h2>Who is learning?</h2>
            <p className="label">Pair type</p>
            <div className="stack">
                {PAIR_TYPES.map((type) => (
                    <button
                        key={type}
                        type="button"
                        className={`btn btn-choice ${pairType === type ? "selected" : ""}`}
                        aria-pressed={pairType === type}
                        onClick={() => setPairType(type)}
                    >
                        {pairType === type && (
                            <span aria-hidden="true">✓ </span>
                        )}
                        {type}
                    </button>
                ))}
            </div>
            <label className="label" htmlFor="partnerA">
                Partner A (learns and teaches)
            </label>
            <input
                id="partnerA"
                className="input"
                value={partnerA}
                placeholder="For example, Tunde"
                onChange={(e) => setPartnerA(e.target.value)}
            />
            <label className="label" htmlFor="partnerB">
                Partner B (listens and shows understanding)
            </label>
            <input
                id="partnerB"
                className="input"
                value={partnerB}
                placeholder="For example, Grandma"
                onChange={(e) => setPartnerB(e.target.value)}
            />
            {!pairType && (
                <p className="note">Choose a pair type to continue.</p>
            )}
            <button
                type="button"
                className="btn btn-primary"
                disabled={!pairType}
                onClick={onContinue}
            >
                Continue
            </button>
            <button type="button" className="btn btn-quiet" onClick={onBack}>
                Back
            </button>
        </div>
    );
}

function Learn({ concept, index, inRevisit, onNext }) {
    return (
        <div className="screen">
            <Progress index={index} inRevisit={inRevisit} />
            <h2>{concept.title.en}</h2>
            <div className="big-emoji" aria-hidden="true">
                {concept.image}
            </div>
            <p className="body-text">{concept.text.en}</p>
            <AudioButton
                file={concept.audio.text}
                lang="en"
                text={concept.text.en}
                label="Listen in English"
            />
            <button type="button" className="btn btn-primary" onClick={onNext}>
                Now teach it
            </button>
        </div>
    );
}

function Teach({
    concept,
    index,
    inRevisit,
    retryCount,
    nameA,
    nameB,
    onDone,
}) {
    return (
        <div className="screen">
            <Progress index={index} inRevisit={inRevisit} />
            <h2>
                {nameA}, teach {nameB}
            </h2>
            <p className="lead">
                Explain this in {meta.homeLanguage}, in your own words.
            </p>
            <div className="big-emoji" aria-hidden="true">
                {concept.image}
            </div>
            {retryCount === 0 ? (
                <div className="card">
                    <p className="body-text">{concept.text.yo}</p>
                    <AudioButton
                        file={concept.audio.text}
                        lang="yo"
                        text={concept.text.yo}
                        label={`Listen in ${meta.homeLanguage}`}
                    />
                </div>
            ) : (
                <div className="card hint">
                    <p className="label">Try again with this hint</p>
                    <p className="body-text">{concept.hint.yo}</p>
                    <p className="body-text muted">{concept.hint.en}</p>
                    <AudioButton
                        file={concept.audio.hint}
                        lang="yo"
                        text={concept.hint.yo}
                        label={`Listen in ${meta.homeLanguage}`}
                    />
                </div>
            )}
            <Recorder />
            <button type="button" className="btn btn-primary" onClick={onDone}>
                I have taught it
            </button>
        </div>
    );
}

function CheckUnderstanding({ index, inRevisit, nameB, onChoose }) {
    const faces = [
        { id: "yes", icon: "😊", en: "Understood", yo: "Ó yé mi" },
        { id: "little", icon: "😐", en: "A little", yo: "Ó yé mi díẹ̀" },
        { id: "no", icon: "🤔", en: "Not yet", yo: "Kò tíì yé mi" },
    ];
    return (
        <div className="screen">
            <Progress index={index} inRevisit={inRevisit} />
            <h2>{nameB}, did you understand?</h2>
            <div className="stack">
                {faces.map((face) => (
                    <button
                        key={face.id}
                        type="button"
                        className="btn btn-choice face"
                        onClick={() => onChoose(face.id)}
                    >
                        <span className="face-icon" aria-hidden="true">
                            {face.icon}
                        </span>
                        <span>
                            {face.yo}
                            <br />
                            <span className="muted">{face.en}</span>
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function CheckShowMe({ concept, index, inRevisit, onResult }) {
    const [picked, setPicked] = useState(null);
    const correct = picked === concept.answer;

    return (
        <div className="screen">
            <Progress index={index} inRevisit={inRevisit} />
            <h2>Show me</h2>
            <p className="body-text">{concept.question.yo}</p>
            <p className="body-text muted">{concept.question.en}</p>
            <AudioButton
                file={concept.audio.question}
                lang="yo"
                text={concept.question.yo}
                label={`Listen in ${meta.homeLanguage}`}
            />
            <div className="stack">
                {concept.options.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        className={`btn btn-choice option ${picked === option.id ? "selected" : ""}`}
                        disabled={picked !== null}
                        onClick={() => setPicked(option.id)}
                    >
                        <span className="face-icon" aria-hidden="true">
                            {option.icon}
                        </span>
                        <span>
                            {option.yo}
                            <br />
                            <span className="muted">{option.en}</span>
                        </span>
                    </button>
                ))}
            </div>
            {picked && (
                <div
                    className={`feedback ${correct ? "good" : "bad"}`}
                    role="status"
                >
                    <span aria-hidden="true">{correct ? "✓" : "✗"}</span>{" "}
                    {correct ? "Yes, that is right." : "Not that one."}
                </div>
            )}
            {picked && (
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onResult(correct)}
                >
                    Continue
                </button>
            )}
        </div>
    );
}

function Result({ status, stars, onNext }) {
    const passed = status === "passed";
    return (
        <div className="screen">
            <div className="big-emoji" aria-hidden="true">
                {passed ? "⭐" : "🔁"}
            </div>
            <h2>{passed ? "Well done" : "We will come back to this one"}</h2>
            <p className="lead">
                {passed
                    ? "You both got it."
                    : "It is saved to revisit at the end."}
            </p>
            <p className="body-text">Stars so far: {stars}</p>
            <button type="button" className="btn btn-primary" onClick={onNext}>
                Next
            </button>
        </div>
    );
}

function Recap({ results, stars, nameA, nameB, onHome, onAbout }) {
    return (
        <div className="screen">
            <h2>
                This week, {nameA} and {nameB}
            </h2>
            <div className="big-emoji" aria-hidden="true">
                🌳
            </div>
            <p className="lead">
                Stars: {stars} of {concepts.length}
            </p>
            <ul className="recap-list">
                {concepts.map((concept, i) => {
                    const result = results.find((r) => r.id === i);
                    const passed = result && result.status === "passed";
                    return (
                        <li key={concept.id} className="card">
                            <span aria-hidden="true">{passed ? "✓" : "↻"}</span>{" "}
                            {concept.title.en}
                            <span className="muted">
                                {" "}
                                — {passed ? "learned together" : "to revisit"}
                            </span>
                        </li>
                    );
                })}
            </ul>
            <button type="button" className="btn btn-primary" onClick={onHome}>
                Home
            </button>
            <button type="button" className="btn btn-quiet" onClick={onAbout}>
                About and credits
            </button>
        </div>
    );
}

function About({ onBack }) {
    return (
        <div className="screen">
            <h2>About and credits</h2>
            <p className="body-text">
                {meta.appName} helps a child and an elder who reads little
                English learn together on one phone, offline, in English and{" "}
                {meta.homeLanguage}.
            </p>
            <h3>Built with</h3>
            <p className="body-text">React, Vite and vite-plugin-pwa.</p>
            <h3>AI assistance</h3>
            <p className="body-text">
                Claude (Anthropic) was used for planning, screen mockups,
                explanations and code help.
            </p>
            <h3>Content</h3>
            <p className="body-text">
                The lessons and {meta.homeLanguage} wording are drafts and still
                need review by a native speaker. Pictures are emoji. Recorded
                audio will be added where it is marked as not recorded yet.
            </p>
            <h3>Limitations</h3>
            <p className="body-text">
                One topic and three questions. No evidence yet of better
                learning outcomes. Progress stays on this device only.
            </p>
            <button type="button" className="btn btn-primary" onClick={onBack}>
                Back
            </button>
        </div>
    );
}

function App() {
    const [screen, setScreen] = useState("home");
    const [pairType, setPairType] = useState("");
    const [partnerA, setPartnerA] = useState("");
    const [partnerB, setPartnerB] = useState("");
    const [conceptIndex, setConceptIndex] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const [results, setResults] = useState([]);
    const [stars, setStars] = useState(0);
    // extra state for the order of concepts and the revisit round
    const [pending, setPending] = useState([1, 2]);
    const [inRevisit, setInRevisit] = useState(false);
    const [lastStatus, setLastStatus] = useState("passed");
    const [aboutFrom, setAboutFrom] = useState("home");

    const concept = concepts[conceptIndex];
    const nameA = partnerA.trim() || "Partner A";
    const nameB = partnerB.trim() || "Partner B";

    function resetAll() {
        setScreen("home");
        setConceptIndex(0);
        setRetryCount(0);
        setResults([]);
        setStars(0);
        setPending([1, 2]);
        setInRevisit(false);
    }

    function openAbout(from) {
        setAboutFrom(from);
        setScreen("about");
    }

    function finishConcept(status) {
        setResults((old) =>
            old
                .filter((r) => r.id !== conceptIndex)
                .concat({ id: conceptIndex, status })
        );
        if (status === "passed") setStars((s) => s + 1);
        setLastStatus(status);
        setScreen("result");
    }

    // Not yet, a little, or a wrong picture answer: retry with the hint, up to 2 times
    function miss() {
        if (retryCount < 2) {
            setRetryCount(retryCount + 1);
            setScreen("teach");
        } else {
            finishConcept("revisit");
        }
    }

    function goNext() {
        setRetryCount(0);
        if (pending.length > 0) {
            setConceptIndex(pending[0]);
            setPending(pending.slice(1));
            setScreen("learn");
            return;
        }
        const toRevisit = results
            .filter((r) => r.status === "revisit")
            .map((r) => r.id);
        if (!inRevisit && toRevisit.length > 0) {
            setInRevisit(true);
            setConceptIndex(toRevisit[0]);
            setPending(toRevisit.slice(1));
            setScreen("learn");
            return;
        }
        setScreen("recap");
    }

    return (
        <main className="app">
            {screen === "home" && (
                <Home
                    onStart={() => setScreen("setup")}
                    onAbout={() => openAbout("home")}
                />
            )}
            {screen === "setup" && (
                <Setup
                    pairType={pairType}
                    setPairType={setPairType}
                    partnerA={partnerA}
                    setPartnerA={setPartnerA}
                    partnerB={partnerB}
                    setPartnerB={setPartnerB}
                    onContinue={() => setScreen("learn")}
                    onBack={() => setScreen("home")}
                />
            )}
            {screen === "learn" && (
                <Learn
                    concept={concept}
                    index={conceptIndex}
                    inRevisit={inRevisit}
                    onNext={() => setScreen("teach")}
                />
            )}
            {screen === "teach" && (
                <Teach
                    concept={concept}
                    index={conceptIndex}
                    inRevisit={inRevisit}
                    retryCount={retryCount}
                    nameA={nameA}
                    nameB={nameB}
                    onDone={() => setScreen("check")}
                />
            )}
            {screen === "check" && (
                <CheckUnderstanding
                    index={conceptIndex}
                    inRevisit={inRevisit}
                    nameB={nameB}
                    onChoose={(id) =>
                        id === "yes" ? setScreen("showme") : miss()
                    }
                />
            )}
            {screen === "showme" && (
                <CheckShowMe
                    concept={concept}
                    index={conceptIndex}
                    inRevisit={inRevisit}
                    onResult={(correct) =>
                        correct ? finishConcept("passed") : miss()
                    }
                />
            )}
            {screen === "result" && (
                <Result status={lastStatus} stars={stars} onNext={goNext} />
            )}
            {screen === "recap" && (
                <Recap
                    results={results}
                    stars={stars}
                    nameA={nameA}
                    nameB={nameB}
                    onHome={resetAll}
                    onAbout={() => openAbout("recap")}
                />
            )}
            {screen === "about" && (
                <About onBack={() => setScreen(aboutFrom)} />
            )}
        </main>
    );
}

export default App;
