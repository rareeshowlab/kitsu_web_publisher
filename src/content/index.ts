import { mount, unmount } from 'svelte';
import PublishModal from './PublishModal.svelte';
import { findHighResMediaUrl } from './MediaExtractor';
import '../app.css';

let modalHost: HTMLElement | null = null;
let svelteComponent: Record<string, any> | null = null;

chrome.runtime.onMessage.addListener((message: any, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    if (message.action === 'open_publish_modal') {
        const { srcUrl, mediaType } = message;

        const highResUrl = findHighResMediaUrl(srcUrl);

        if (!modalHost) {
            modalHost = document.createElement('div');
            modalHost.id = 'kitsu-publisher-root';
            // 최상위 컨테이너 자체에 이벤트를 강제로 활성화하여 외부 사이트의 body pointer-events: none 을 뚫도록 함
            modalHost.style.position = 'absolute';
            modalHost.style.zIndex = '2147483647';
            modalHost.style.pointerEvents = 'auto';
            document.body.appendChild(modalHost);
        }

        if (svelteComponent) {
            unmount(svelteComponent);
            svelteComponent = null;
        }

        svelteComponent = mount(PublishModal, {
            target: modalHost,
            props: {
                srcUrl: highResUrl,
                mediaType: mediaType
            }
        });
    }
});
