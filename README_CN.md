# Chrome 扩展插件脚手架

一个全面的、生产就绪的 Chrome 扩展插件开发脚手架。基于 Manifest V3 构建。

## 特性

- **Manifest V3**: 最新的 Chrome 扩展标准
- **模块化架构**: 清晰的关注点分离
- **后台服务工作者**: 处理后台任务和事件
- **弹出窗口界面**: 美观的 UI 带设置控制
- **内容脚本**: 与网页交互
- **选项页面**: 完整的设置管理
- **本地存储**: 持久化设置存储
- **消息传递**: 组件间通信

## 快速开始

### 安装扩展

1. 打开 Chrome 并导航到 `chrome://extensions/`
2. 启用 **开发者模式**（右上角切换）
3. 点击 **加载已解压的扩展程序**
4. 选择此目录

### 开发

```bash
# 复制脚手架
cp -r chrome-extension-boilerplate my-new-extension

# 进入新项目
cd my-new-extension

# 开始开发！
```

## 项目结构

```
chrome-extension-boilerplate/
├── manifest.json          # 扩展配置
├── background.js          # 后台服务工作者
├── popup.html             # 弹出窗口 UI
├── popup.js               # 弹出窗口逻辑
├── content.js             # 内容脚本（注入到页面）
├── content.css            # 内容脚本样式
├── options.html           # 选项页面 UI
├── options.js             # 选项页面逻辑
├── icons/                 # 扩展图标
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # 说明文档
```

## 核心组件

### manifest.json
定义扩展元数据、权限和资源。

### background.js
处理：
- 扩展安装/更新事件
- 浏览器启动
- 标签页事件
- 消息路由
- 设置管理

### popup.html / popup.js
扩展的弹出界面，包含：
- 状态指示器
- 快速操作
- 设置开关
- 选项页面链接

### content.js
注入到网页中用于：
- 与页面 DOM 交互
- 接收来自 popup/background 的消息
- 注入样式

### options.html / options.js
完整的设置管理页面，包含：
- 通用设置开关
- 主题选择
- 自定义 CSS 输入
- 高级选项

## 通信模式

```
Popup → Background → Content Script → Web Page
    ←               ←               ←
```

### 消息类型

| 动作 | 描述 |
|--------|-------------|
| `getSettings` | 获取当前设置 |
| `updateSettings` | 更新设置 |
| `contentAction` | 触发内容脚本动作 |
| `getPageInfo` | 获取页面信息 |

## 权限

扩展请求以下权限：

- `storage`: 本地保存设置
- `activeTab`: 访问当前标签页
- `scripting`: 以编程方式注入脚本
- `tabs`: 访问标签页信息

## 自定义

### 更改扩展名称

编辑 `manifest.json`：
```json
{
  "name": "你的扩展名称",
  "description": "你的扩展描述"
}
```

### 添加新设置

1. 在 `background.js` 的 `getDefaultSettings()` 中添加设置
2. 更新 `popup.js` 处理新设置
3. 在 `options.html` 中添加 UI 元素
4. 更新 `options.js` 管理设置

### 添加内容脚本功能

编辑 `content.js`：
```javascript
handleMessage(request, sender, sendResponse) {
  switch (request.action) {
    case 'newFeature':
      // 实现你的功能
      sendResponse({ result: 'success' });
      break;
  }
}
```

## 测试

1. 在 `chrome://extensions/` 中重新加载扩展
2. 检查后台控制台：
   - 前往 `chrome://extensions/`
   - 点击扩展下的 **Service Worker**
3. 检查弹出窗口控制台：
   - 右键点击弹出窗口 → **检查**
4. 检查内容脚本控制台：
   - 打开页面 → 右键点击 → **检查**

## 部署

### 准备发布到 Chrome 网上应用店

1. 更新 `manifest.json`：
   - 唯一的 `name`
   - 详细的 `description`
   - 正确的 `version`
2. 生成合适的图标（PNG, 16x16, 32x32, 48x48, 128x128）
3. 创建扩展的 ZIP 文件
4. 上传到 [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)

## 许可证

MIT License

## 贡献

欢迎提交问题和拉取请求！

## 国际化 (i18n)

扩展支持英文和中文两种语言。添加新文本内容时请遵循以下指南。

### 项目结构

```
chrome-extension-boilerplate/
├── _locales/
│   ├── en/
│   │   └── messages.json    # 英文翻译
│   └── zh_CN/
│       └── messages.json    # 中文翻译
└── ...
```

### 添加新翻译

1. **在两个语言文件中添加翻译键**：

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

2. **在 JavaScript 中使用 `getI18n()` 方法**：

```javascript
// 在 popup.js 或 options.js 中
getI18n(key, fallback = '') {
  return chrome.i18n.getMessage(key) || fallback;
}

// 使用示例
element.textContent = this.getI18n('your_key_name', '默认文本');
```

### 键命名规范

- 使用小写蛇形命名：`save_changes`, `status_active`
- 添加上下文前缀：`btn_save`, `label_enable`
- 避免空格、特殊字符或中文字符

### 实现模式

1. **HTML**: 为需要翻译的元素添加唯一 `id`

```html
<button id="saveButton">保存</button>
```

2. **JavaScript**: 初始化元素并通过 `getI18n()` 设置文本

```javascript
// 初始化元素
this.saveButton = document.getElementById('saveButton');

// 在 updateI18nText() 方法中更新文本
this.saveButton.textContent = this.getI18n('btn_save', '保存');
```

3. **语言切换**: 扩展自动处理语言切换。用户可以在以下位置更改语言：
   - 弹出窗口：点击语言按钮
   - 选项页面：选择语言选项

### 支持的语言

| 代码 | 语言 | 文件 |
|------|----------|------|
| `en` | English | `_locales/en/messages.json` |
| `zh_CN` | 中文（简体） | `_locales/zh_CN/messages.json` |

### 添加新语言

1. 在 `_locales/` 下创建新文件夹：`_locales/[语言代码]/`
2. 创建包含所有翻译键的 `messages.json`
3. 如有需要更新 `manifest.json`

### 最佳实践

- 始终在 `getI18n(key, fallback)` 中提供回退文本
- 保持翻译键稳定（避免重命名）
- 添加新键时更新所有语言文件
- 使用 Chrome 的 `chrome.i18n.getMessage()` API 保持一致性

## 注意事项

- 始终在 Chrome 中测试更改
- 遵循 [Chrome 扩展最佳实践](https://developer.chrome.com/docs/extensions/mv3/best-practices/)
- 最小化权限请求
- 优雅处理边缘情况