import { useState, useEffect, useRef } from 'react';

export interface ToastState {
  message: string;
  type: 'success' | 'error';
}

export function useLayoutToast(language: string): {
  toast: ToastState | null;
  setToast: (t: ToastState | null) => void;
} {
  const [toast, setToast] = useState<ToastState | null>(null);
  const isFirstMount = useRef(true);

  // Détection du changement de langue
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const toastMessages: Record<string, string> = {
      FR: "La langue de la plateforme a été configurée en Français. Le contenu a été rafraîchi.",
      EN: "Platform language successfully updated to English. Content refreshed.",
      PT: "Idioma da plataforma atualizado para o Português. Conteúdo atualizado.",
      ES: "El idioma de la plataforma se ha cambiado a Español. Contenido actualizado.",
      AR: "تم تغيير لغة المنصة إلى العربية. تم تحديث المحتوى.",
      RU: "Язык платформы изменен на Русский. Контент обновлен.",
      JP: "プラットフォームの言語を日本語に変更しました。コンテンツを更新しました。",
      HE: "שפת הפלטפורמה שונתה לעברית. התוכן עודכן.",
      KO: "플랫폼 언어가 한국어로 변경되었습니다. 콘텐츠가 업데이트되었습니다.",
    };
    setToast({ message: toastMessages[language] || toastMessages.FR, type: 'success' });
  }, [language]);

  // Auto-dismiss du toast après 4.5s
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  return { toast, setToast };
}
