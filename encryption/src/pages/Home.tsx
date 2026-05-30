import { useState, useEffect, useCallback, useRef } from "react";
import {
  generatePrimes,
  generateRSAKeys,
  encrypt,
  decrypt,
  type RSAKeyPair,
} from "@/lib/rsa";

type Step = "select-primes" | "generate-keys" | "encrypt" | "decrypt" | "complete";

const PRIME_POOL = generatePrimes(2, 97);

const STEP_META: Record<Step, { label: string; num: number }> = {
  "select-primes": { label: "选择素数", num: 1 },
  "generate-keys": { label: "生成密钥", num: 2 },
  encrypt: { label: "加密过程", num: 3 },
  decrypt: { label: "解密过程", num: 4 },
  complete: { label: "完成", num: 5 },
};

function PrimeSelector({
  selected,
  onSelect,
  exclude,
  label,
}: {
  selected: number | null;
  onSelect: (n: number) => void;
  exclude: number | null;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-sm font-medium text-cyan-300 tracking-wider uppercase">
        {label}
      </div>
      <div className="text-3xl font-bold text-white min-h-[44px] flex items-center">
        {selected ?? <span className="text-slate-600 animate-pulse">?</span>}
      </div>
      <div className="grid grid-cols-8 gap-1.5">
        {PRIME_POOL.filter((p) => p !== exclude).map((p) => (
          <button
            key={p}
            onClick={() => onSelect(p)}
            className={`
              w-10 h-10 rounded-lg text-sm font-mono font-semibold transition-all duration-200
              ${
                selected === p
                  ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/40 scale-110 ring-2 ring-cyan-400"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white hover:scale-105"
              }
            `}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function KeyGenerationAnimation({
  keyPair,
  onComplete,
}: {
  keyPair: RSAKeyPair;
  onComplete: () => void;
}) {
  const [visibleStep, setVisibleStep] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const steps = [
    {
      label: "计算模数 n",
      formula: `n = p × q = ${keyPair.p} × ${keyPair.q}`,
      result: `n = ${keyPair.n}`,
      color: "text-cyan-400",
    },
    {
      label: "计算欧拉函数 φ(n)",
      formula: `φ(n) = (p-1) × (q-1) = ${keyPair.p - 1} × ${keyPair.q - 1}`,
      result: `φ(n) = ${keyPair.phi}`,
      color: "text-purple-400",
    },
    {
      label: "选择公钥指数 e",
      formula: `gcd(e, φ(n)) = 1 且 1 < e < φ(n)`,
      result: `e = ${keyPair.e}`,
      color: "text-emerald-400",
    },
    {
      label: "计算私钥指数 d",
      formula: `d × e ≡ 1 (mod φ(n))`,
      result: `d = ${keyPair.d}`,
      color: "text-amber-400",
    },
    {
      label: "密钥生成完成",
      formula: ``,
      result: "",
      color: "text-white",
    },
  ];

  useEffect(() => {
    if (visibleStep < steps.length) {
      timerRef.current = setTimeout(() => {
        setVisibleStep((s) => s + 1);
      }, 1200);
    } else {
      onComplete();
    }
    return () => clearTimeout(timerRef.current);
  }, [visibleStep, steps.length, onComplete]);

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      {steps.slice(0, Math.min(visibleStep + 1, steps.length)).map((step, i) => (
        <div
          key={i}
          className={`
            bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 transition-all duration-500
            ${i < visibleStep ? "opacity-60" : i === visibleStep ? "animate-fadeInScale" : ""}
          `}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
              {i + 1}
            </span>
            <span className={`font-semibold ${step.color}`}>{step.label}</span>
          </div>
          {step.formula && (
            <div className="font-mono text-slate-300 text-sm ml-9">{step.formula}</div>
          )}
          {step.result && (
            <div className={`font-mono font-bold text-lg ml-9 mt-1 ${step.color}`}>
              {step.result}
            </div>
          )}
        </div>
      ))}

      {visibleStep >= steps.length - 1 && (
        <div className="animate-fadeInScale grid grid-cols-2 gap-4 mt-2">
          <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 border border-emerald-600/30 rounded-xl p-5 text-center">
            <div className="text-xs uppercase tracking-widest text-emerald-400 mb-2">
              🔓 公钥 (Public Key)
            </div>
            <div className="font-mono text-xl font-bold text-emerald-300">
              (e={keyPair.e}, n={keyPair.n})
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 border border-amber-600/30 rounded-xl p-5 text-center">
            <div className="text-xs uppercase tracking-widest text-amber-400 mb-2">
              🔐 私钥 (Private Key)
            </div>
            <div className="font-mono text-xl font-bold text-amber-300">
              (d={keyPair.d}, n={keyPair.n})
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EncryptionAnimation({
  keyPair,
  message,
  onComplete,
}: {
  keyPair: RSAKeyPair;
  message: number;
  onComplete: (ciphertext: number) => void;
}) {
  const [phase, setPhase] = useState(0);
  const ciphertext = encrypt(message, keyPair.e, keyPair.n);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const [particles, setParticles] = useState<{ id: number; tx: number; ty: number; delay: number }[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      tx: (Math.random() - 0.5) * 200,
      ty: (Math.random() - 0.5) * 150,
      delay: Math.random() * 0.5,
    }));
    setParticles(newParticles);
  }, []);

  useEffect(() => {
    if (phase === 0) {
      timerRef.current = setTimeout(() => setPhase(1), 1200);
    } else if (phase === 1) {
      timerRef.current = setTimeout(() => setPhase(2), 1500);
    } else if (phase === 2) {
      timerRef.current = setTimeout(() => setPhase(3), 1800);
    } else if (phase === 3) {
      timerRef.current = setTimeout(() => setPhase(4), 1200);
    } else if (phase === 4) {
      timerRef.current = setTimeout(() => onComplete(ciphertext), 1500);
    }
    return () => clearTimeout(timerRef.current);
  }, [phase, ciphertext, onComplete]);

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-10 w-full justify-center relative">
        <div
          className={`
          relative transition-all duration-700 min-w-[180px] text-center
          ${phase >= 2 ? "opacity-30 scale-90" : "opacity-100 scale-100"}
        `}
        >
          <div
            className={`
            bg-gradient-to-br from-blue-900/50 to-blue-800/30 border-2 rounded-2xl p-6
            transition-all duration-700
            ${phase >= 1 ? "border-blue-500/60 shadow-xl shadow-blue-500/30" : "border-blue-700/40"}
          `}
          >
            <div className="text-xs uppercase tracking-widest text-blue-400 mb-2">📄 明文</div>
            <div className="font-mono text-4xl font-bold text-blue-200">{message}</div>
          </div>
          {phase >= 1 && phase < 3 && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
              <div
                className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
                style={{ animation: "scanLine 1s linear infinite" }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 relative">
          {phase >= 1 && phase < 4 && (
            <div key={phase} className="animate-fadeInScale relative">
              <div
                className={`
                text-6xl transition-transform duration-300
                ${phase === 2 ? "animate-lockRotate" : ""}
              `}
              >
                {phase < 3 ? "🔓" : "🔒"}
              </div>
              {phase === 2 && (
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-cyan-400 rounded-full animate-ping" />
              )}
              <div className="text-xs text-cyan-400 text-center mt-2 font-mono">
                公钥 (e={keyPair.e}, n={keyPair.n})
              </div>
            </div>
          )}

          {phase >= 1 && (
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`
                  w-2 h-2 rounded-full bg-cyan-400
                  ${phase >= 2 ? "animate-pulse" : ""}
                `}
                  style={{
                    animationDelay: `${i * 0.1}s`,
                    opacity: phase >= 2 + i * 0.2 ? 1 : 0.3,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative min-w-[180px] text-center">
          <div
            className={`
            relative border-2 rounded-2xl p-6 overflow-hidden transition-all duration-700
            ${
              phase >= 3
                ? "bg-gradient-to-br from-red-900/50 to-red-800/30 border-red-500/60 shadow-xl shadow-red-500/30 opacity-100 scale-100"
                : "bg-slate-800/30 border-slate-700/30 opacity-40 scale-90"
            }
            ${phase >= 2 && phase < 4 ? "animate-wrapIn" : ""}
          `}
          >
            <div
              className={`
              text-xs uppercase tracking-widest mb-2 transition-colors duration-500
              ${phase >= 3 ? "text-red-400" : "text-slate-600"}
            `}
            >
              🔐 密文
            </div>
            <div
              className={`
              font-mono text-4xl font-bold transition-all duration-500
              ${phase >= 3 ? "text-red-200 animate-floatDown" : "text-slate-700"}
            `}
            >
              {phase >= 3 ? ciphertext : "· · ·"}
            </div>

            {phase >= 2 && phase < 4 && (
              <div className="absolute inset-0 pointer-events-none">
                {particles.map((p) => (
                  <div
                    key={p.id}
                    className="absolute left-1/2 top-1/2 w-2 h-2 bg-cyan-400 rounded-full"
                    style={
                      {
                        animation: `particleFloat 1.5s ease-out ${p.delay}s forwards`,
                        "--tx": `${p.tx}px`,
                        "--ty": `${p.ty}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            {phase >= 3 && phase < 4 && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-20 h-20 border-2 border-red-400/40 rounded-full animate-pulseRing" />
              </div>
            )}
          </div>
        </div>
      </div>

      {phase >= 1 && phase < 4 && (
        <div className="animate-fadeInScale text-center">
          <div className="text-slate-400 text-sm mb-2">
            {phase === 1 && "📡 公钥正在传输..."}
            {phase === 2 && "⚡ 数据加密中..."}
            {phase === 3 && "✨ 加密完成！"}
          </div>
          <div className="flex gap-1 justify-center">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {phase >= 4 && (
        <div className="animate-successPop flex items-center gap-3 text-emerald-400 bg-emerald-900/30 px-6 py-3 rounded-xl border border-emerald-600/30">
          <span className="text-2xl">✓</span>
          <span className="font-semibold text-lg">
            加密完成！{message} → {ciphertext}
          </span>
        </div>
      )}
    </div>
  );
}

function DecryptionAnimation({
  keyPair,
  ciphertext,
  originalMessage,
  onComplete,
}: {
  keyPair: RSAKeyPair;
  ciphertext: number;
  originalMessage: number;
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState(0);
  const decrypted = decrypt(ciphertext, keyPair.d, keyPair.n);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const [particles, setParticles] = useState<{ id: number; tx: number; ty: number; delay: number }[]>([]);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      tx: (Math.random() - 0.5) * 200,
      ty: (Math.random() - 0.5) * 150,
      delay: Math.random() * 0.5,
    }));
    setParticles(newParticles);

    const newSparkles = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: 10 + Math.random() * 80,
      y: 10 + Math.random() * 80,
      delay: Math.random() * 1.5,
    }));
    setSparkles(newSparkles);
  }, []);

  useEffect(() => {
    if (phase === 0) {
      timerRef.current = setTimeout(() => setPhase(1), 1200);
    } else if (phase === 1) {
      timerRef.current = setTimeout(() => setPhase(2), 1500);
    } else if (phase === 2) {
      timerRef.current = setTimeout(() => setPhase(3), 1800);
    } else if (phase === 3) {
      timerRef.current = setTimeout(() => setPhase(4), 1200);
    } else if (phase === 4) {
      timerRef.current = setTimeout(() => onComplete(), 1500);
    }
    return () => clearTimeout(timerRef.current);
  }, [phase, onComplete]);

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-10 w-full justify-center relative">
        <div
          className={`
          relative transition-all duration-700 min-w-[180px] text-center
          ${phase >= 2 ? "opacity-30 scale-90" : "opacity-100 scale-100"}
        `}
        >
          <div
            className={`
            bg-gradient-to-br from-red-900/50 to-red-800/30 border-2 rounded-2xl p-6
            transition-all duration-700
            ${phase >= 1 ? "border-red-500/60 shadow-xl shadow-red-500/30" : "border-red-700/40"}
          `}
          >
            <div className="text-xs uppercase tracking-widest text-red-400 mb-2">🔐 密文</div>
            <div className="font-mono text-4xl font-bold text-red-200">{ciphertext}</div>
          </div>
          {phase >= 1 && phase < 3 && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
              <div
                className="absolute w-full h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent"
                style={{ animation: "scanLine 1s linear infinite" }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 relative">
          {phase >= 1 && phase < 4 && (
            <div key={phase} className="animate-fadeInScale relative">
              <div
                className={`
                text-6xl transition-transform duration-300
                ${phase === 2 ? "animate-unlockRotate" : ""}
              `}
              >
                {phase < 3 ? "🔒" : "🔓"}
              </div>
              {phase === 2 && (
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-amber-400 rounded-full animate-ping" />
              )}
              <div className="text-xs text-amber-400 text-center mt-2 font-mono">
                私钥 (d={keyPair.d}, n={keyPair.n})
              </div>
            </div>
          )}

          {phase >= 1 && (
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`
                  w-2 h-2 rounded-full bg-amber-400
                  ${phase >= 2 ? "animate-pulse" : ""}
                `}
                  style={{
                    animationDelay: `${i * 0.1}s`,
                    opacity: phase >= 2 + i * 0.2 ? 1 : 0.3,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative min-w-[180px] text-center">
          <div
            className={`
            relative border-2 rounded-2xl p-6 overflow-hidden transition-all duration-700
            ${
              phase >= 3
                ? "bg-gradient-to-br from-emerald-900/50 to-emerald-800/30 border-emerald-500/60 shadow-xl shadow-emerald-500/30 opacity-100 scale-100"
                : "bg-slate-800/30 border-slate-700/30 opacity-40 scale-90"
            }
            ${phase >= 2 && phase < 4 ? "animate-wrapOut" : ""}
          `}
          >
            <div
              className={`
              text-xs uppercase tracking-widest mb-2 transition-colors duration-500
              ${phase >= 3 ? "text-emerald-400" : "text-slate-600"}
            `}
            >
              📄 明文
            </div>
            <div
              className={`
              font-mono text-4xl font-bold transition-all duration-500
              ${phase >= 3 ? "text-emerald-200 animate-floatDown" : "text-slate-700"}
            `}
            >
              {phase >= 3 ? decrypted : "· · ·"}
            </div>

            {phase >= 2 && phase < 4 && (
              <div className="absolute inset-0 pointer-events-none">
                {particles.map((p) => (
                  <div
                    key={p.id}
                    className="absolute left-1/2 top-1/2 w-2 h-2 bg-emerald-400 rounded-full"
                    style={
                      {
                        animation: `particleFloat 1.5s ease-out ${p.delay}s forwards`,
                        "--tx": `${p.tx}px`,
                        "--ty": `${p.ty}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            {phase >= 3 && (
              <div className="absolute inset-0 pointer-events-none">
                {sparkles.map((s) => (
                  <div
                    key={s.id}
                    className="absolute w-2 h-2 text-emerald-300 animate-sparkle"
                    style={{
                      left: `${s.x}%`,
                      top: `${s.y}%`,
                      animationDelay: `${s.delay}s`,
                    }}
                  >
                    ✦
                  </div>
                ))}
              </div>
            )}

            {phase >= 3 && phase < 4 && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-20 h-20 border-2 border-emerald-400/40 rounded-full animate-pulseRing" />
              </div>
            )}
          </div>
        </div>
      </div>

      {phase >= 1 && phase < 4 && (
        <div className="animate-fadeInScale text-center">
          <div className="text-slate-400 text-sm mb-2">
            {phase === 1 && "📡 私钥正在传输..."}
            {phase === 2 && "⚡ 数据解密中..."}
            {phase === 3 && "✨ 解密完成！"}
          </div>
          <div className="flex gap-1 justify-center">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-amber-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {phase >= 4 && decrypted === originalMessage && (
        <div className="animate-successPop flex items-center gap-3 text-emerald-400 bg-emerald-900/30 px-6 py-3 rounded-xl border border-emerald-600/30">
          <span className="text-2xl">✓</span>
          <span className="font-semibold text-lg">
            解密成功！{ciphertext} → {decrypted}，与原始明文一致！
          </span>
        </div>
      )}
    </div>
  );
}

function FlowDiagram({
  keyPair,
  message,
  ciphertext,
  step,
}: {
  keyPair: RSAKeyPair;
  message: number;
  ciphertext: number | null;
  step: Step;
}) {
  const encActive = step === "encrypt" || step === "decrypt" || step === "complete";
  const decActive = step === "decrypt" || step === "complete";

  return (
    <div className="flex items-center justify-center gap-3 py-4 overflow-x-auto">
      <div className="bg-blue-900/30 border border-blue-700/40 rounded-lg px-4 py-3 text-center min-w-[100px]">
        <div className="text-[10px] uppercase tracking-widest text-blue-400 mb-1">明文</div>
        <div className="font-mono font-bold text-blue-300 text-lg">{message}</div>
      </div>

      <div className="flex items-center gap-1">
        <div className={`w-8 h-0.5 transition-colors duration-500 ${encActive ? "bg-cyan-400" : "bg-slate-700"}`} />
        <div className={`text-xs px-2 py-1 rounded transition-colors duration-500 ${encActive ? "bg-cyan-900/50 text-cyan-300 border border-cyan-700/50" : "bg-slate-800 text-slate-600 border border-slate-700/30"}`}>
          加密
          <br />
          <span className="font-mono text-[10px]">m<sup>e</sup> mod n</span>
        </div>
        <div className={`w-8 h-0.5 transition-colors duration-500 ${encActive ? "bg-cyan-400" : "bg-slate-700"}`} />
      </div>

      <div
        className={`border rounded-lg px-4 py-3 text-center min-w-[100px] transition-all duration-500 ${
          ciphertext !== null
            ? "bg-red-900/30 border-red-700/40"
            : "bg-slate-800/30 border-slate-700/30"
        }`}
      >
        <div className="text-[10px] uppercase tracking-widest text-red-400 mb-1">密文</div>
        <div className="font-mono font-bold text-red-300 text-lg">
          {ciphertext ?? "···"}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className={`w-8 h-0.5 transition-colors duration-500 ${decActive ? "bg-amber-400" : "bg-slate-700"}`} />
        <div className={`text-xs px-2 py-1 rounded transition-colors duration-500 ${decActive ? "bg-amber-900/50 text-amber-300 border border-amber-700/50" : "bg-slate-800 text-slate-600 border border-slate-700/30"}`}>
          解密
          <br />
          <span className="font-mono text-[10px]">c<sup>d</sup> mod n</span>
        </div>
        <div className={`w-8 h-0.5 transition-colors duration-500 ${decActive ? "bg-amber-400" : "bg-slate-700"}`} />
      </div>

      <div
        className={`border rounded-lg px-4 py-3 text-center min-w-[100px] transition-all duration-500 ${
          step === "complete"
            ? "bg-emerald-900/30 border-emerald-700/40"
            : "bg-slate-800/30 border-slate-700/30"
        }`}
      >
        <div className="text-[10px] uppercase tracking-widest text-emerald-400 mb-1">明文</div>
        <div className="font-mono font-bold text-emerald-300 text-lg">
          {step === "complete" ? message : "···"}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [step, setStep] = useState<Step>("select-primes");
  const [p, setP] = useState<number | null>(null);
  const [q, setQ] = useState<number | null>(null);
  const [keyPair, setKeyPair] = useState<RSAKeyPair | null>(null);
  const [message, setMessage] = useState<number>(42);
  const [ciphertext, setCiphertext] = useState<number | null>(null);
  const [customMessage, setCustomMessage] = useState("42");

  const handleGenerateKeys = useCallback(() => {
    if (p && q) {
      const keys = generateRSAKeys(p, q);
      if (keys) {
        setKeyPair(keys);
        setStep("generate-keys");
      }
    }
  }, [p, q]);

  const handleKeyGenComplete = useCallback(() => {
    setStep("encrypt");
  }, []);

  const handleEncryptComplete = useCallback(
    (c: number) => {
      setCiphertext(c);
      setStep("decrypt");
    },
    [],
  );

  const handleDecryptComplete = useCallback(() => {
    setStep("complete");
  }, []);

  const handleReset = useCallback(() => {
    setStep("select-primes");
    setP(null);
    setQ(null);
    setKeyPair(null);
    setCiphertext(null);
    setMessage(42);
    setCustomMessage("42");
  }, []);

  const handleMessageSubmit = useCallback(() => {
    const num = parseInt(customMessage, 10);
    if (!isNaN(num) && keyPair && num > 0 && num < keyPair.n) {
      setMessage(num);
    }
  }, [customMessage, keyPair]);

  const stepOrder: Step[] = ["select-primes", "generate-keys", "encrypt", "decrypt", "complete"];
  const currentStepIndex = stepOrder.indexOf(step);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400 bg-clip-text text-transparent mb-2">
            RSA 加密解密可视化
          </h1>
          <p className="text-slate-400 text-sm">
            交互式演示 RSA 非对称加密算法的完整过程
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          {stepOrder.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300
                  ${
                    i < currentStepIndex
                      ? "bg-cyan-600/30 text-cyan-300 border border-cyan-600/40"
                      : i === currentStepIndex
                        ? "bg-purple-600/30 text-purple-300 border border-purple-500/60 shadow-lg shadow-purple-500/20"
                        : "bg-slate-800/50 text-slate-600 border border-slate-700/30"
                  }
                `}
              >
                <span className="w-5 h-5 rounded-full bg-slate-700/80 flex items-center justify-center text-[10px] font-bold">
                  {i < currentStepIndex ? "✓" : STEP_META[s].num}
                </span>
                {STEP_META[s].label}
              </div>
              {i < stepOrder.length - 1 && (
                <div
                  className={`w-6 h-0.5 transition-colors duration-300 ${
                    i < currentStepIndex ? "bg-cyan-600/60" : "bg-slate-700/30"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {keyPair && (
          <div className="mb-6 bg-slate-800/30 border border-slate-700/30 rounded-xl p-4">
            <FlowDiagram
              keyPair={keyPair}
              message={message}
              ciphertext={ciphertext}
              step={step}
            />
          </div>
        )}

        <div className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-6 backdrop-blur-sm">
          {step === "select-primes" && (
            <div className="animate-fadeIn">
              <h2 className="text-xl font-semibold text-center mb-6 text-slate-200">
                第一步：选择两个不同的素数 p 和 q
              </h2>
              <div className="grid grid-cols-2 gap-8 mb-6">
                <PrimeSelector
                  selected={p}
                  onSelect={setP}
                  exclude={q}
                  label="素数 p"
                />
                <PrimeSelector
                  selected={q}
                  onSelect={setQ}
                  exclude={p}
                  label="素数 q"
                />
              </div>
              {p && q && (
                <div className="animate-fadeInScale text-center">
                  <div className="inline-block bg-slate-700/50 rounded-lg px-6 py-3 mb-4">
                    <span className="text-slate-400">已选择：</span>
                    <span className="text-cyan-400 font-mono font-bold"> p = {p}</span>
                    <span className="text-slate-500 mx-3">,</span>
                    <span className="text-purple-400 font-mono font-bold">q = {q}</span>
                  </div>
                  <div>
                    <button
                      onClick={handleGenerateKeys}
                      className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-semibold px-8 py-3 rounded-xl shadow-lg shadow-purple-500/20 transition-all duration-200 hover:scale-105"
                    >
                      生成密钥 →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === "generate-keys" && keyPair && (
            <div className="animate-fadeIn">
              <h2 className="text-xl font-semibold text-center mb-6 text-slate-200">
                第二步：生成 RSA 密钥对
              </h2>
              <KeyGenerationAnimation
                keyPair={keyPair}
                onComplete={handleKeyGenComplete}
              />
            </div>
          )}

          {step === "encrypt" && keyPair && (
            <div className="animate-fadeIn">
              <h2 className="text-xl font-semibold text-center mb-6 text-slate-200">
                第三步：加密明文
              </h2>
              <div className="flex items-center justify-center gap-3 mb-6">
                <label className="text-slate-400 text-sm">输入明文 (1 ~ {keyPair.n - 1}):</label>
                <input
                  type="number"
                  min={1}
                  max={keyPair.n - 1}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 w-28 text-center font-mono text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  onClick={handleMessageSubmit}
                  className="bg-slate-700 hover:bg-slate-600 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  确认
                </button>
              </div>
              <EncryptionAnimation
                keyPair={keyPair}
                message={message}
                onComplete={handleEncryptComplete}
              />
            </div>
          )}

          {step === "decrypt" && keyPair && ciphertext !== null && (
            <div className="animate-fadeIn">
              <h2 className="text-xl font-semibold text-center mb-6 text-slate-200">
                第四步：解密密文
              </h2>
              <DecryptionAnimation
                keyPair={keyPair}
                ciphertext={ciphertext}
                originalMessage={message}
                onComplete={handleDecryptComplete}
              />
            </div>
          )}

          {step === "complete" && keyPair && ciphertext !== null && (
            <div className="animate-fadeIn text-center">
              <div className="text-5xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-emerald-400 mb-3">RSA 加密解密完成！</h2>
              <p className="text-slate-400 mb-6">
                明文 {message} 经过加密变为密文 {ciphertext}，再经过解密恢复为明文 {message}
              </p>
              <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto mb-6">
                <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-xl p-4">
                  <div className="text-xs text-emerald-400 uppercase tracking-widest mb-2">公钥 (加密)</div>
                  <div className="font-mono text-emerald-300 font-bold">(e={keyPair.e}, n={keyPair.n})</div>
                </div>
                <div className="bg-amber-900/20 border border-amber-700/30 rounded-xl p-4">
                  <div className="text-xs text-amber-400 uppercase tracking-widest mb-2">私钥 (解密)</div>
                  <div className="font-mono text-amber-300 font-bold">(d={keyPair.d}, n={keyPair.n})</div>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-semibold px-8 py-3 rounded-xl shadow-lg shadow-purple-500/20 transition-all duration-200 hover:scale-105"
              >
                重新开始
              </button>
            </div>
          )}
        </div>

        <div className="mt-8 bg-slate-800/30 border border-slate-700/30 rounded-xl p-5 text-sm text-slate-500">
          <h3 className="font-semibold text-slate-400 mb-2">RSA 算法原理</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
            <div>
              <span className="text-cyan-400">1.</span> 选择两个大素数 p, q
            </div>
            <div>
              <span className="text-cyan-400">2.</span> 计算 n = p × q
            </div>
            <div>
              <span className="text-cyan-400">3.</span> 计算 φ(n) = (p-1)(q-1)
            </div>
            <div>
              <span className="text-cyan-400">4.</span> 选择 e: gcd(e, φ(n)) = 1
            </div>
            <div>
              <span className="text-cyan-400">5.</span> 计算 d: d × e ≡ 1 (mod φ(n))
            </div>
            <div>
              <span className="text-cyan-400">6.</span> 公钥 (e, n), 私钥 (d, n)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
