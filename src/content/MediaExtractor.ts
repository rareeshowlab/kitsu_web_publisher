export function findHighResMediaUrl(srcUrl: string, element?: Element): string {
    // 우선 기본적으로 클릭된 url을 반환합니다.
    let targetUrl = srcUrl;

    // TODO: 웹사이트 특성(ComfyUI, Higgsfield 등)에 맞는 고해상도 URL 탐색 로직 추가
    // 예를 들어:
    // 1. data-full-res 속성 확인
    // 2. a 태그 부모의 href 확인 (라이트박스 링크)
    // 3. 이미지 URL 패턴 변환 (e.g. /thumb/ -> /original/)

    // 간단한 예시 휴리스틱:
    if (element && element.parentElement && element.parentElement.tagName === 'A') {
        const href = (element.parentElement as HTMLAnchorElement).href;
        if (href.match(/\.(jpeg|jpg|png|gif|mp4|webm)$/i)) {
            targetUrl = href;
        }
    }

    return targetUrl;
}
