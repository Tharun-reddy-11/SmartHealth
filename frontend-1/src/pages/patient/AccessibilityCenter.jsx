import { useMemo, useState } from "react";
import { LuLanguages, LuMic, LuVolume2 } from "react-icons/lu";

const copy = {
  English: {
    title: "Please take BP medicine after breakfast.",
    body: "Voice reminders help elderly patients and family caregivers stay consistent.",
  },
  Hindi: {
    title: "कृपया नाश्ते के बाद BP की दवा लें।",
    body: "आवाज रिमाइंडर बुजुर्ग मरीजों और परिवार की देखभाल में मदद करते हैं।",
  },
  Telugu: {
    title: "దయచేసి అల్పాహారం తర్వాత BP మందు తీసుకోండి.",
    body: "వాయిస్ రిమైండర్లు వృద్ధులకు మరియు కుటుంబ సంరక్షకులకు సహాయం చేస్తాయి.",
  },
};

export default function AccessibilityCenter() {
  const [language, setLanguage] = useState("English");
  const activeCopy = useMemo(() => copy[language], [language]);

  const speak = () => {
    if (!window.speechSynthesis) {
      return;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(activeCopy.title));
  };

  return (
    <div className="space-y-6">
      <header className="rounded-lg bg-slate-950 p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-300">
          <LuLanguages />
          Multilingual and voice reminders
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">Accessible healthcare for every family member</h1>
        <p className="mt-3 max-w-3xl text-slate-200">
          English, Hindi, and Telugu support with browser voice playback for medicine reminders.
        </p>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap gap-3">
          {Object.keys(copy).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLanguage(item)}
              className={`rounded-md px-5 py-3 text-sm font-bold transition ${language === item ? "bg-slate-950 text-white" : "border border-slate-200 text-slate-600 hover:border-emerald-200 hover:text-emerald-700"}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-lg bg-[#f6f8fb] p-6">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
            <LuMic />
            Reminder preview
          </p>
          <h2 className="mt-3 text-2xl font-black text-slate-950">{activeCopy.title}</h2>
          <p className="mt-3 text-slate-600">{activeCopy.body}</p>
          <button
            type="button"
            onClick={speak}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            <LuVolume2 />
            Play voice reminder
          </button>
        </div>
      </section>
    </div>
  );
}
