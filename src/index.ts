// Main export - new modular ContentProtection
import { ContentProtection } from "./core/ContentProtection";
export default ContentProtection;


// Export all modules for advanced usage
export { RightClickProtection } from "./modules/RightClickProtection";
export { KeyboardShortcutsProtection } from "./modules/KeyboardShortcutsProtection";
export { TextSelectionProtection } from "./modules/TextSelectionProtection";
export { DragDropProtection } from "./modules/DragDropProtection";
export { DeveloperToolsProtection } from "./modules/DeveloperToolsProtection";
export { PrintProtection } from "./modules/PrintProtection";
export { ClipboardProtection } from "./modules/ClipboardProtection";
export { ScreenshotProtection } from "./modules/ScreenshotProtection";
export { ImageProtection } from "./modules/ImageProtection";
export { FrameBustingProtection } from "./modules/FrameBustingProtection";
export { ViewSourceProtection } from "./modules/ViewSourceProtection";
export { DownloadProtection } from "./modules/DownloadProtection";

// Export types
export * from "./types/index";

