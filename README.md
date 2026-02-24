# Kitsu Web Publisher 🦊

**[Raree-show Lab](https://rareeshowlab.com)** 에서 제작한 웹 브라우저 미디어 퍼블리싱 도구입니다.


## 🚀 주요 기능

-   **Kitsu 연동**: 자신의 Kitsu 서버 주소와 계정으로 로그인하여 프로젝트 데이터를 불러옵니다.
-   **간편한 퍼블리시**: 브라우저에서 보고 있는 이미지나 영상 커뮤니케이션을 위해 Kitsu의 특정 프로젝트, 샷(Shot), 태스크(Task)를 선택하여 업로드할 수 있습니다.
-   **상태 업데이트**: 파일을 게시하면서 태스크의 상태(예: TODO, WIP, REV 등)를 동시에 변경할 수 있습니다.
-   **미디어 미리보기**: 업로드된 미디어는 Kitsu의 댓글(Comment) 섹션에 미리보기와 함께 게시됩니다.
-   **컨텍스트 메뉴 지원**: 웹 페이지의 이미지나 영상을 오른쪽 클릭하여 즉시 Kitsu로 보낼 수 있는 통합 메뉴를 제공합니다.

## 🛠 기술 스택

-   **Frontend**: [Svelte 5](https://svelte.dev/)
-   **Bundler**: [Vite](https://vitejs.dev/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
-   **Extension Tooling**: [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin)

## 📦 시작하기

### 개발 모드 설정

1.  저장소를 클론합니다.
    ```bash
    git clone https://github.com/rareeshowlab/kitsu_web_publisher.git
    cd kitsu_web_publisher
    ```

2.  의존성 패키지를 설치합니다.
    ```bash
    npm install
    ```

3.  개발용 빌드를 실행합니다 (HMR 지원).
    ```bash
    npm run dev
    ```
    *실행 결과로 프로젝트 루트에 `dist` 폴더가 생성됩니다.*

4.  Chrome 브라우저에서 확장 프로그램 페이지(`chrome://extensions/`)를 엽니다.
5.  **개발자 모드**를 활성화합니다.
6.  **압축해제된 확장 프로그램을 로드합니다** 버튼을 클릭하고, 프로젝트 내에 생성된 **`dist`** 폴더를 선택합니다.

### 빌드

프로덕션용 빌드를 생성하려면 다음 명령어를 실행합니다:
```bash
npm run build
```

## 📂 프로젝트 구조

-   `src/api/`: Kitsu API 통신 로직 (`kitsu.ts`)
-   `src/content/`: 웹 페이지에 주입되는 컨텐츠 스크립트
-   `src/background.ts`: 서비스 워커 및 백그라운드 로직
-   `src/App.svelte`: 확장 프로그램 팝업 UI 메인 컴포넌트
-   `manifest.json`: Chrome 확장 프로그램 설정 파일

## 🏢 제작 및 유지보수

- **Raree-show Lab** ([rareeshowlab.com](https://rareeshowlab.com))

## 📝 라이선스

이 프로젝트는 [MIT License](LICENSE)에 따라 라이선스가 부여됩니다.
