import { useState, useRef, useCallback } from "react";
import { fileToBase64, formatByteSize } from "../utils/base64Utils";

interface FileEncoderProps {
  onShowToast: (message: string) => void;
}

export function FileEncoder({ onShowToast }: FileEncoderProps) {
  const [base64, setBase64] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [mimeType, setMimeType] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type || "application/octet-stream");
    const b64 = await fileToBase64(file);
    setBase64(b64);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleCopyBase64 = () => {
    navigator.clipboard.writeText(base64);
    onShowToast("Base64をコピーしました");
  };

  const handleCopyDataUrl = () => {
    const dataUrl = `data:${mimeType};base64,${base64}`;
    navigator.clipboard.writeText(dataUrl);
    onShowToast("Data URLをコピーしました");
  };

  const handleClear = () => {
    setBase64("");
    setFileName("");
    setFileSize(0);
    setMimeType("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-4 animate-slide-up">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-amber-400 dark:hover:border-amber-500 transition-colors cursor-pointer text-center"
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="hidden"
        />
        <svg className="w-10 h-10 mx-auto text-gray-400 dark:text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          ファイルをドラッグ＆ドロップ、またはクリックして選択
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          すべてのファイル形式に対応
        </p>
      </div>

      {base64 && (
        <>
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white shadow-lg">
            <div className="flex justify-between text-sm">
              <span className="opacity-80">ファイル名</span>
              <span className="font-medium truncate ml-4">{fileName}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="opacity-80">MIMEタイプ</span>
              <span className="font-medium">{mimeType}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="opacity-80">元サイズ</span>
              <span className="font-medium">{formatByteSize(fileSize)}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="opacity-80">Base64サイズ</span>
              <span className="font-medium">{formatByteSize(base64.length)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleCopyBase64}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
            >
              Base64のみコピー
            </button>
            <button
              onClick={handleCopyDataUrl}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
            >
              Data URLコピー
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Base64出力</label>
              <button onClick={handleClear} className="text-xs px-2.5 py-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">クリア</button>
            </div>
            <textarea
              value={base64}
              readOnly
              className="w-full h-32 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-gray-100 text-xs font-mono resize-none"
              onClick={handleCopyBase64}
            />
          </div>
        </>
      )}
    </div>
  );
}
