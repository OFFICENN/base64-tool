import { useState, useCallback } from "react";
import { textToBase64, base64ToText, isValidBase64 } from "../utils/base64Utils";

interface TextEncoderProps {
  onShowToast: (message: string) => void;
}

export function TextEncoderPanel({ onShowToast }: TextEncoderProps) {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const handleConvert = useCallback(() => {
    setError("");
    if (!input.trim()) {
      setOutput("");
      return;
    }
    try {
      if (mode === "encode") {
        setOutput(textToBase64(input));
      } else {
        if (!isValidBase64(input)) {
          setError("有効なBase64文字列ではありません");
          setOutput("");
          return;
        }
        setOutput(base64ToText(input));
      }
    } catch {
      setError(mode === "encode" ? "エンコードに失敗しました" : "デコードに失敗しました。有効なBase64文字列を入力してください");
      setOutput("");
    }
  }, [input, mode]);

  const handleInputChange = (value: string) => {
    setInput(value);
    setError("");
    if (!value.trim()) {
      setOutput("");
      return;
    }
    try {
      if (mode === "encode") {
        setOutput(textToBase64(value));
      } else {
        if (isValidBase64(value)) {
          setOutput(base64ToText(value));
          setError("");
        } else {
          setOutput("");
        }
      }
    } catch {
      setOutput("");
    }
  };

  const handleSwap = () => {
    setMode((prev) => (prev === "encode" ? "decode" : "encode"));
    setInput(output);
    setOutput(input);
    setError("");
  };

  const handleCopy = useCallback(() => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    onShowToast("コピーしました");
  }, [output, onShowToast]);

  const handleClear = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex gap-2">
        <button
          onClick={() => { setMode("encode"); setInput(""); setOutput(""); setError(""); }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            mode === "encode"
              ? "bg-amber-600 text-white shadow-md shadow-amber-500/25"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
          }`}
        >
          エンコード（テキスト → Base64）
        </button>
        <button
          onClick={() => { setMode("decode"); setInput(""); setOutput(""); setError(""); }}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            mode === "decode"
              ? "bg-amber-600 text-white shadow-md shadow-amber-500/25"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
          }`}
        >
          デコード（Base64 → テキスト）
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {mode === "encode" ? "テキスト入力" : "Base64入力"}
          </label>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {input.length.toLocaleString()} 文字
          </span>
        </div>
        <textarea
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={mode === "encode" ? "変換したいテキストを入力..." : "Base64文字列を入力..."}
          className="w-full h-36 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono resize-none"
        />
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={handleSwap}
          className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors"
          aria-label="入れ替え"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </button>
        <button
          onClick={handleConvert}
          className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm transition-colors shadow-sm"
        >
          変換
        </button>
        <button
          onClick={handleClear}
          className="px-4 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700"
        >
          クリア
        </button>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {mode === "encode" ? "Base64出力" : "テキスト出力"}
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {output.length.toLocaleString()} 文字
            </span>
            {output && (
              <button
                onClick={handleCopy}
                className="text-xs px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors font-medium"
              >
                コピー
              </button>
            )}
          </div>
        </div>
        <textarea
          value={output}
          readOnly
          placeholder="変換結果がここに表示されます"
          className="w-full h-36 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-gray-100 text-sm font-mono resize-none cursor-text"
          onClick={handleCopy}
        />
      </div>

      {output && (
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white shadow-lg animate-slide-up">
          <div className="flex justify-between text-sm">
            <span className="opacity-80">入力サイズ</span>
            <span className="font-medium">{new Blob([input]).size.toLocaleString()} bytes</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="opacity-80">出力サイズ</span>
            <span className="font-medium">{new Blob([output]).size.toLocaleString()} bytes</span>
          </div>
          {mode === "encode" && (
            <div className="flex justify-between text-sm mt-1">
              <span className="opacity-80">サイズ増加率</span>
              <span className="font-medium">
                {input ? `${((new Blob([output]).size / new Blob([input]).size) * 100).toFixed(0)}%` : "—"}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
