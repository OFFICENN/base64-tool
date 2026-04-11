import { useState, useCallback } from "react";
import { Header } from "./components/Header";
import { DarkModeToggle } from "./components/DarkModeToggle";
import { TextEncoderPanel } from "./components/TextEncoder";
import { ImageEncoder } from "./components/ImageEncoder";
import { FileEncoder } from "./components/FileEncoder";
import { Toast } from "./components/Toast";
import { NameSettingModal } from "./components/NameSettingModal";
import { useUserName } from "./hooks/useUserName";
import { useDarkMode } from "./hooks/useDarkMode";

type TabId = "text" | "image" | "file";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "text", label: "テキスト", icon: "📝" },
  { id: "image", label: "画像", icon: "🖼️" },
  { id: "file", label: "ファイル", icon: "📁" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("text");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showNameModal, setShowNameModal] = useState(false);

  const { userName, updateUserName, isLocked } = useUserName();
  const { isDark, toggleDarkMode } = useDarkMode();

  const handleShowToast = useCallback((message: string) => {
    setToastMessage(null);
    requestAnimationFrame(() => setToastMessage(message));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <DarkModeToggle isDark={isDark} onToggle={toggleDarkMode} />

      <div className="max-w-2xl mx-auto px-4 pb-12">
        <Header
          userName={userName}
          isLocked={isLocked}
          onOpenSettings={() => setShowNameModal(true)}
        />

        <div className="flex gap-2 mb-5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-amber-600 text-white shadow-md shadow-amber-500/25"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {activeTab === "text" && <TextEncoderPanel onShowToast={handleShowToast} />}
        {activeTab === "image" && <ImageEncoder onShowToast={handleShowToast} />}
        {activeTab === "file" && <FileEncoder onShowToast={handleShowToast} />}

        <footer className="mt-10 text-center text-xs text-gray-400 dark:text-gray-500">
          {!isLocked && (
            <button
              onClick={() => setShowNameModal(true)}
              className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
            >
              名前を設定する
            </button>
          )}
          <p className="mt-2">&copy; OFFICENN</p>
        </footer>
      </div>

      {showNameModal && !isLocked && (
        <NameSettingModal
          currentName={userName}
          onSave={updateUserName}
          onClose={() => setShowNameModal(false)}
        />
      )}

      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </div>
  );
}
