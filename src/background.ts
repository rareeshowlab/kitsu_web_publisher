// Kitsu Web Publisher Background Script

chrome.runtime.onInstalled.addListener(() => {
    // 중복 제거 후 생성
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: "publish-to-kitsu",
            title: "Kitsu 대상에 Publish",
            contexts: ["image", "video"]
        });
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "publish-to-kitsu" && tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
            action: "open_publish_modal",
            srcUrl: info.srcUrl,
            mediaType: info.mediaType,
            pageUrl: info.pageUrl
        }).then(() => {
            // success
        }).catch((err) => {
            console.warn("Content script not ready or error:", err);
            // 만약 content script가 로드되지 않은 페이지라면 (예: 크롬 확장프로그램 페이지 등)
            // 사용자에게 알림을 띄우거나 조용히 무시할 수 있습니다.
        });
    }
});
