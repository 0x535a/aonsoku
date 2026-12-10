import { useEffect, useState } from "react";
import { hasElectronBridge } from "@/utils/desktop";

interface AppWindowType {
  isFullscreen: boolean;
  isMaximized: boolean;
  enterFullscreenWindow: () => Promise<void>;
  exitFullscreenWindow: () => Promise<void>;
  maximizeWindow: () => void;
  minimizeWindow: () => void;
  closeWindow: () => void;
}

export function useAppWindow(): AppWindowType {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (!hasElectronBridge()) return;
    const refresh = async () => {
      setIsFullscreen(await window.api.isFullScreen());
      setIsMaximized(await window.api.isMaximized());
    };
    refresh();
    window.api.fullscreenStatusListener(setIsFullscreen);
    window.api.maximizedStatusListener(setIsMaximized);
    return () => {
      window.api.removeFullscreenStatusListener();
      window.api.removeMaximizedStatusListener();
    };
  }, []);

  return {
    isFullscreen,
    isMaximized,
    enterFullscreenWindow: async () => {
      if (!hasElectronBridge() || (await window.api.isFullScreen())) return;
      window.api.enterFullScreen();
      setIsFullscreen(true);
    },
    exitFullscreenWindow: async () => {
      if (!hasElectronBridge() || !(await window.api.isFullScreen())) return;
      window.api.exitFullScreen();
      setIsFullscreen(false);
    },
    maximizeWindow: () => {
      if (hasElectronBridge()) window.api.toggleMaximize(isMaximized);
    },
    minimizeWindow: () => {
      if (hasElectronBridge()) window.api.toggleMinimize();
    },
    closeWindow: () => {
      if (hasElectronBridge()) window.api.closeWindow();
    },
  };
}
