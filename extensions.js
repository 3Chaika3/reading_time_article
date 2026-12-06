const vscode = require('vscode');

const WPM = 180;
const SEC_PER_IMAGE = 5;

let widgetDecorationType;

function activate(context) {
    widgetDecorationType = vscode.window.createTextEditorDecorationType({});

    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(updateWidget),
        vscode.workspace.onDidChangeTextDocument(updateWidget),
        vscode.window.onDidChangeTextEditorVisibleRanges(updateWidget),
        widgetDecorationType
    );

    updateWidget();
}

function updateWidget() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        return;
    }

    const visibleRanges = editor.visibleRanges;
    if (!visibleRanges || visibleRanges.length === 0) {
        return;
    }

    const document = editor.document;
    const topVisibleLine = visibleRanges[0].start.line;
    const bottomVisibleLine = visibleRanges[visibleRanges.length - 1].end.line;

    const startPosition = new vscode.Position(topVisibleLine, 0);
    const endPosition = new vscode.Position(
        document.lineCount - 1,
        document.lineAt(document.lineCount - 1).text.length
    );

    const remainingText = document.getText(new vscode.Range(startPosition, endPosition));

    const mdImages = (remainingText.match(/!\[.*?\]\(.*?\)/g) || []).length;
    const htmlImages = (remainingText.match(/<img\b[^>]*>/gi) || []).length;
    const totalImages = mdImages + htmlImages;

    const cleanText = remainingText
        .replace(/!\[.*?\]\(.*?\)/g, ' ')
        .replace(/<img\b[^>]*>/gi, ' ');

    const wordsMatch = cleanText.match(/[a-zA-Zа-яА-ЯёЁ0-9_-]+/g);
    const wordCount = wordsMatch ? wordsMatch.length : 0;

    if (wordCount === 0 && totalImages === 0) {
        editor.setDecorations(widgetDecorationType, []);
        return;
    }

    const totalSeconds = Math.ceil((wordCount / WPM) * 60 + totalImages * SEC_PER_IMAGE);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const timeText = minutes > 0
        ? `${minutes} мин ${seconds.toString().padStart(2, '0')} сек`
        : `${seconds} сек`;

    const badgeText = `⏱ ~${timeText} · ${wordCount} сл. · ${totalImages} изобр.`;

    const targetLine = Math.max(topVisibleLine, bottomVisibleLine - 2);
    const lineEndPos = document.lineAt(targetLine).range.end;

    const decoration = {
        range: new vscode.Range(lineEndPos, lineEndPos),
        renderOptions: {
            after: {
                contentText: badgeText,
                textDecoration: '; position: absolute; right: 120px; pointer-events: none;',
                padding: '3px 10px',
                backgroundColor: 'rgba(45, 45, 50, 0.9)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '6px'
            }
        }
    };

    editor.setDecorations(widgetDecorationType, [decoration]);
}

function deactivate() {
    if (widgetDecorationType) {
        widgetDecorationType.dispose();
    }
}

module.exports = {
    activate,
    deactivate
};