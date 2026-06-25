class BackgroundService {
  constructor() {
    this.initializeEventListeners();
    this.loadSettings();
  }

  initializeEventListeners() {
    chrome.runtime.onInstalled.addListener((details) => {
      this.handleInstalled(details);
    });

    chrome.runtime.onStartup.addListener(() => {
      this.handleStartup();
    });

    chrome.tabs.onCreated.addListener((tab) => {
      this.handleTabCreated(tab);
    });

    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      this.handleTabUpdated(tabId, changeInfo, tab);
    });

    chrome.storage.local.onChanged.addListener((changes, areaName) => {
      this.handleStorageChanged(changes, areaName);
    });

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true;
    });
  }

  async loadSettings() {
    const result = await chrome.storage.local.get(['extensionSettings']);
    this.settings = result.extensionSettings || this.getDefaultSettings();
  }

  getDefaultSettings() {
    return {
      enabled: true,
      theme: 'light',
      notifications: true,
      language: 'en'
    };
  }

  async handleInstalled(details) {
    console.log('Extension installed:', details.reason);
    
    if (details.reason === 'install') {
      await chrome.storage.local.set({
        extensionSettings: this.getDefaultSettings()
      });
      
      this.showNotification('Extension Installed', 'Welcome! The extension is ready to use.');
    } else if (details.reason === 'update') {
      this.showNotification('Extension Updated', 'The extension has been updated to the latest version.');
    }
  }

  handleStartup() {
    console.log('Browser started, extension active');
  }

  handleTabCreated(tab) {
    console.log('New tab created:', tab.id);
  }

  handleTabUpdated(tabId, changeInfo, tab) {
    if (changeInfo.status === 'complete' && tab.url) {
      console.log('Tab loaded:', tab.url);
    }
  }

  handleStorageChanged(changes, areaName) {
    console.log('Storage changed:', changes, areaName);
    if (changes.extensionSettings) {
      this.settings = changes.extensionSettings.newValue;
    }
  }

  handleMessage(request, sender, sendResponse) {
    switch (request.action) {
      case 'getSettings':
        sendResponse({ settings: this.settings });
        break;
      case 'updateSettings':
        this.updateSettings(request.payload).then(() => {
          sendResponse({ success: true });
        });
        break;
      case 'log':
        console.log('Message from content/popup:', request.payload);
        sendResponse({ received: true });
        break;
      default:
        sendResponse({ error: 'Unknown action' });
    }
  }

  async updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    await chrome.storage.local.set({ extensionSettings: this.settings });
  }

  showNotification(title, message) {
    if (this.settings?.notifications !== false) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: title,
        message: message
      });
    }
  }

  async sendMessageToContent(tabId, message) {
    try {
      const response = await chrome.tabs.sendMessage(tabId, message);
      return response;
    } catch (error) {
      console.log('Error sending message to content script:', error);
      return null;
    }
  }
}

const backgroundService = new BackgroundService();

console.log('Background service worker initialized');