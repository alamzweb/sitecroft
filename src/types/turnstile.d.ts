interface Window {
  turnstile?: {
    render: (
      container: HTMLElement,
      options: {
        sitekey: string;
        theme?: "light" | "dark" | "auto";
        callback?: (token: string) => void;
        "error-callback"?: () => void;
      }
    ) => string;

    reset: (widgetId?: string) => void;
    remove: (widgetId: string) => void;
  };
}