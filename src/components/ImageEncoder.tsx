import { useState, useRef, useCallback } from "react";
import { fileToBase64, fileToDataUrl, formatByteSize } from "../utils/base64Utils";

interface ImageEncoderProps {
  onShowToast: (message: string) => void;
}

export function ImageEncoder({ onShowToast }: ImageEncoderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [base64, setBase64] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [mimeType, setMimeType] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      onShowToast("画像ファイルを選択してください");
      return;
    }
    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type);

    const [dataUrl, b64] = await Promise.all([
      fileToDataUrl(file),
      fileToBase64(file),
    ]);
    setPreview(dataUrl);
    setBase64(b64);
  }, [onShowToast]);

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
    if (!preview) return;
    navigator.clipboard.writeText(preview);
    onShowToast("Data URLをコピーしました");
  };

  const handleCopyImgTag = () => {
    if (!preview) return;
    navigator.clipboard.writeText(`<img src="${preview}" alt="${fileName}" />`);
    onShowToast("imgタグをコピーしました");
  };

  const handleCopyCssUrl = () => {
    if (!preview) return;
    navigator.clipboard.writeText(`url(${preview})`);
    onShowToast("CSS url()をコピーしました");
  };

  const handleClear = () => {
    setPreview(null);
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
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="hidden"
        />
        <svg className="w-10 h-10 mx-auto text-gray-400 dark:text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
        </svg>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          画像をドラッグ＆ドロップ、またはクリックして選択
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          PNG, JPG, GIF, SVG, WebP 対応
        </p>
      </div>

      {preview && (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">プレビュー</h3>
              <button
                onClick={handleClear}
                className="text-xs px-2.5 py-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                クリア
              </button>
            </div>
            <div className="flex justify-center bg-gray-100 dark:bg-gray-700 rounded-xl p-4" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23ccc'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23ccc'/%3E%3C/svg%3E\")", backgroundSize: "20px 20px" }}>
              <img src={preview} alt={fileName} className="max-h-48 max-w-full object-contain" />
            </div>
          </div>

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
            <CopyButton label="Base64のみ" onClick={handleCopyBase64} />
            <CopyButton label="Data URL" onClick={handleCopyDataUrl} />
            <CopyButton label="<img>タグ" onClick={handleCopyImgTag} />
            <CopyButton label="CSS url()" onClick={handleCopyCssUrl} />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Base64出力</label>
              <span className="text-xs text-gray-400 dark:text-gray-500">{base64.length.toLocaleString()} 文字</span>
            </div>
            <textarea
              value={base64}
              readOnly
              className="w-full h-28 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-gray-100 text-xs font-mono resize-none"
              onClick={handleCopyBase64}
            />
          </div>
        </>
      )}
    </div>
  );
}

function CopyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
    >
      {label}
    </button>
  );
}
