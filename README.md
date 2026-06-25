# Chrome Extension Boilerplate

A comprehensive, production-ready Chrome Extension boilerplate for quick development. Built with Manifest V3.

## Features

- **Manifest V3**: Latest Chrome extension standard
- **Modular Architecture**: Clean separation of concerns
- **Background Service Worker**: Handles background tasks and events
- **Popup Interface**: Beautiful UI with settings controls
- **Content Script**: Interacts with web pages
- **Options Page**: Full settings management
- **Local Storage**: Persistent settings storage
- **Message Passing**: Communication between components

## Quick Start

### Install Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select this directory

### Development

```bash
# Clone or copy this boilerplate
cp -r chrome-extension-boilerplate my-new-extension

# Navigate to the new project
cd my-new-extension

# Start developing!
```

## Project Structure

```
chrome-extension-boilerplate/
├── manifest.json          # Extension configuration
├── background.js          # Background service worker
├── popup.html             # Popup UI
├── popup.js               # Popup logic
├── content.js             # Content script (injected into pages)
├── content.css            # Content script styles
├── options.html           # Options page UI
├── options.js             # Options page logic
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # This file
```

## Key Components

### manifest.json
Defines extension metadata, permissions, and resources.

### background.js
Handles:
- Extension installation/update events
- Browser startup
- Tab events
- Message routing
- Settings management

### popup.html / popup.js
The extension's popup interface with:
- Status indicator
- Quick actions
- Toggle settings
- Link to options page

### content.js
Injected into web pages to:
- Interact with page DOM
- Receive messages from popup/background
- Inject styles

### options.html / options.js
Full settings management page with:
- General settings toggles
- Theme selection
- Custom CSS input
- Advanced options

## Communication Pattern

```
Popup → Background → Content Script → Web Page
    ←               ←               ←
```

### Message Types

| Action | Description |
|--------|-------------|
| `getSettings` | Retrieve current settings |
| `updateSettings` | Update settings |
| `contentAction` | Trigger content script action |
| `getPageInfo` | Get page information |

## Permissions

The extension requests the following permissions:

- `storage`: Save settings locally
- `activeTab`: Access current tab
- `scripting`: Inject scripts programmatically
- `tabs`: Access tab information

## Customization

### Changing Extension Name

Edit `manifest.json`:
```json
{
  "name": "Your Extension Name",
  "description": "Your extension description"
}
```

### Adding New Settings

1. Add setting to `background.js` `getDefaultSettings()`
2. Update `popup.js` to handle the new setting
3. Update `options.html` with UI elements
4. Update `options.js` to manage the setting

### Adding Content Script Features

Edit `content.js`:
```javascript
handleMessage(request, sender, sendResponse) {
  switch (request.action) {
    case 'newFeature':
      // Implement your feature
      sendResponse({ result: 'success' });
      break;
  }
}
```

## Testing

1. Reload extension in `chrome://extensions/`
2. Check background console:
   - Go to `chrome://extensions/`
   - Click **Service Worker** under your extension
3. Check popup console:
   - Right-click popup → **Inspect**
4. Check content script console:
   - Open page → Right-click → **Inspect**

## Deployment

### Prepare for Chrome Web Store

1. Update `manifest.json` with:
   - Unique `name`
   - Detailed `description`
   - Correct `version`
2. Generate proper icons (PNG, 16x16, 32x32, 48x48, 128x128)
3. Create a ZIP file of the extension
4. Upload to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)

## License

MIT License

## Contributing

Feel free to submit issues and pull requests!

## Internationalization (i18n)

The extension supports English and Chinese languages. Follow these guidelines when adding new text content.

### Project Structure

```
chrome-extension-boilerplate/
├── _locales/
│   ├── en/
│   │   └── messages.json    # English translations
│   └── zh_CN/
│       └── messages.json    # Chinese translations
└── ...
```

### Adding New Translations

1. **Add translation keys to both language files**:

```json
// _locales/en/messages.json
{
  "your_key_name": {
    "message": "English text here",
    "description": "Description of what this key is for"
  }
}
```

```json
// _locales/zh_CN/messages.json
{
  "your_key_name": {
    "message": "中文文本",
    "description": "这个键的用途说明"
  }
}
```

2. **Use `getI18n()` method in JavaScript**:

```javascript
// In popup.js or options.js
getI18n(key, fallback = '') {
  return chrome.i18n.getMessage(key) || fallback;
}

// Usage
element.textContent = this.getI18n('your_key_name', 'Default text');
```

### Key Naming Conventions

- Use lowercase snake_case: `save_changes`, `status_active`
- Prefix with context: `btn_save`, `label_enable`
- Avoid spaces, special characters, or Chinese characters

### Implementation Pattern

1. **HTML**: Add unique `id` to elements needing translation

```html
<button id="saveButton">Save</button>
```

2. **JavaScript**: Initialize element and set text via `getI18n()`

```javascript
// Initialize elements
this.saveButton = document.getElementById('saveButton');

// Update text in updateI18nText() method
this.saveButton.textContent = this.getI18n('btn_save', 'Save');
```

3. **Language Switching**: The extension automatically handles language switching. Users can change language in:
   - Popup: Click language buttons
   - Options page: Select language option

### Supported Languages

| Code | Language | File |
|------|----------|------|
| `en` | English | `_locales/en/messages.json` |
| `zh_CN` | Chinese (Simplified) | `_locales/zh_CN/messages.json` |

### Adding a New Language

1. Create new folder under `_locales/`: `_locales/[lang_code]/`
2. Create `messages.json` with all translation keys
3. Update `manifest.json` if needed

### Best Practices

- Always provide fallback text in `getI18n(key, fallback)`
- Keep translation keys stable (avoid renaming)
- Update all language files when adding new keys
- Use Chrome's `chrome.i18n.getMessage()` API for consistency

## Notes

- Always test changes in Chrome
- Follow [Chrome Extension Best Practices](https://developer.chrome.com/docs/extensions/mv3/best-practices/)
- Keep permissions to a minimum
- Handle edge cases gracefully