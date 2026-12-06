const vscode = require('vscode');
function activate(context) {
    vscode.window.showInformationMessage('ПРОВЕРКА: Плагин запустился!');
}
function deactivate() {}
module.exports = { activate, deactivate };
