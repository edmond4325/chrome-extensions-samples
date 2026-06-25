class PopupController {
  constructor() {
    this.settings = {};
    this.currentLang = 'en';
    this.initializeElements();
    this.bindEvents();
    this.loadSettings();
    this.loadLanguage();
    this.updateI18nText();
  }

  initializeElements() {
    this.statusBadge = document.getElementById('statusBadge');
    this.infoBox = document.getElementById('infoBox');
    this.actionButton = document.getElementById('actionButton');
    this.refreshButton = document.getElementById('refreshButton');
    this.enableToggle = document.getElementById('enableToggle');
    this.notificationsToggle = document.getElementById('notificationsToggle');
    
    this.extensionTitle = document.getElementById('extensionTitle');
    this.extensionVersion = document.getElementById('extensionVersion');
    this.statusTitle = document.getElementById('statusTitle');
    this.quickActionsTitle = document.getElementById('quickActionsTitle');
    this.settingsTitle = document.getElementById('settingsTitle');
    this.enableFeatureLabel = document.getElementById('enableFeatureLabel');
    this.notificationsLabel = document.getElementById('notificationsLabel');
    this.languageTitle = document.getElementById('languageTitle');
    this.langEn = document.getElementById('langEn');
    this.langZh = document.getElementById('langZh');
    this.openSettingsLink = document.getElementById('openSettingsLink');
  }

  bindEvents() {
    this.actionButton.addEventListener('click', () => this.handleAction());
    this.refreshButton.addEventListener('click', () => this.loadSettings());
    this.enableToggle.addEventListener('change', (e) => this.updateSetting('enabled', e.target.checked));
    this.notificationsToggle.addEventListener('change', (e) => this.updateSetting('notifications', e.target.checked));
    
    this.langEn.addEventListener('click', () => this.setLanguage('en'));
    this.langZh.addEventListener('click', () => this.setLanguage('zh_CN'));
  }

  getI18n(key, fallback = '') {
    return chrome.i18n.getMessage(key) || fallback;
  }

  updateI18nText() {
    this.extensionTitle.textContent = this.getI18n('extensionTitle', 'Chrome Extension');
    this.extensionVersion.textContent = this.getI18n('extensionVersion', 'Boilerplate v1.0.0');
    this.statusTitle.textContent = this.getI18n('status', 'Extension Status');
    this.quickActionsTitle.textContent = this.getI18n('quickActions', 'Quick Actions');
    this.settingsTitle.textContent = this.getI18n('settings', 'Settings');
    this.enableFeatureLabel.textContent = this.getI18n('enableFeature', 'Enable Feature');
    this.notificationsLabel.textContent = this.getI18n('notifications', 'Notifications');
    this.languageTitle.textContent = this.getI18n('language', 'Language');
    this.langEn.textContent = this.getI18n('english', 'English');
    this.langZh.textContent = this.getI18n('chinese', '中文');
    this.openSettingsLink.textContent = this.getI18n('openSettings', 'Open Full Settings');
    this.actionButton.textContent = this.getI18n('runAction', 'Run Action');
    this.refreshButton.textContent = this.getI18n('refreshSettings', 'Refresh Settings');
    
    this.updateUI();
  }

  async loadLanguage() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      if (response && response.settings && response.settings.language) {
        this.currentLang = response.settings.language;
      }
      this.updateLanguageSelector();
    } catch (error) {
      console.error('Error loading language:', error);
    }
  }

  async setLanguage(lang) {
    try {
      await chrome.runtime.sendMessage({
        action: 'updateSettings',
        payload: { language: lang }
      });
      this.currentLang = lang;
      this.updateLanguageSelector();
      this.updateI18nText();
    } catch (error) {
      console.error('Error setting language:', error);
    }
  }

  updateLanguageSelector() {
    this.langEn.classList.toggle('active', this.currentLang === 'en');
    this.langZh.classList.toggle('active', this.currentLang === 'zh_CN');
  }

  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      if (response && response.settings) {
        this.settings = response.settings;
        this.currentLang = this.settings.language || 'en';
        this.updateLanguageSelector();
        this.updateUI();
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  updateUI() {
    this.statusBadge.textContent = this.settings.enabled 
      ? this.getI18n('statusActive', 'Active') 
      : this.getI18n('statusInactive', 'Inactive');
    this.statusBadge.className = `status-badge ${this.settings.enabled ? 'active' : 'inactive'}`;
    
    this.enableToggle.checked = this.settings.enabled || false;
    this.notificationsToggle.checked = this.settings.notifications || false;
    
    this.infoBox.textContent = this.settings.enabled 
      ? this.getI18n('infoMessage', 'Click the button below to interact with the current page.')
      : this.getI18n('infoMessage', 'Click the button below to interact with the current page.');
  }

  async updateSetting(key, value) {
    try {
      await chrome.runtime.sendMessage({ 
        action: 'updateSettings', 
        payload: { [key]: value } 
      });
      this.settings[key] = value;
      this.updateUI();
    } catch (error) {
      console.error('Error updating setting:', error);
    }
  }

  async handleAction() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab && tab.id) {
        const response = await chrome.tabs.sendMessage(tab.id, { 
          action: 'contentAction',
          payload: { message: 'Hello from Popup!' }
        });
        
        if (response) {
          this.infoBox.textContent = `Content script responded: ${response.result}`;
        } else {
          this.infoBox.textContent = this.getI18n('infoMessage', 'No response from content script. Page may need to be refreshed.');
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      this.infoBox.textContent = 'Error: ' + error.message;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});