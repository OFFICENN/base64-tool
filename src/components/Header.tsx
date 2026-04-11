interface HeaderProps {
  userName: string;
  isLocked: boolean;
  onOpenSettings: () => void;
}

export function Header({ userName, isLocked, onOpenSettings }: HeaderProps) {
  return (
    <header className="text-center py-6">
      <h1 className="text-3xl sm:text-4xl font-bold text-amber-600 dark:text-amber-400 tracking-tight">
        {userName ? `${userName}さんの` : ""}Base64変換
      </h1>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        テキスト・画像・ファイルをBase64にエンコード/デコード
      </p>
      {userName && !isLocked && (
        <button
          onClick={onOpenSettings}
          className="mt-1 text-xs text-gray-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
        >
          名前を変更
        </button>
      )}
    </header>
  );
}
