<script lang="ts">
    import {
        login,
        getProjects,
        getShots,
        getTasks,
        getTaskStatuses,
        publishFile,
        type KitsuProject,
        type KitsuShot,
        type KitsuTask,
        type KitsuTaskStatus,
    } from "../api/kitsu";

    export let srcUrl: string = "";
    export let mediaType: string = "image";

    let isVisible = true;
    let statusMsg = "";
    let isError = false;
    let isSuccess = false;
    let isLoading = false;

    // Login State
    let isLoggedIn = false;
    let host = "https://";
    let email = "";
    let password = "";
    let token = "";

    // Publish State
    let projects: KitsuProject[] = [];
    let shots: KitsuShot[] = [];
    let tasks: KitsuTask[] = [];
    let taskStatuses: KitsuTaskStatus[] = [];

    let selectedProject = "";
    let selectedShot = "";
    let selectedTask = "";
    let selectedStatus = "";
    let comment = "";

    chrome.storage.local.get(
        [
            "kitsuHost",
            "kitsuEmail",
            "kitsuToken",
            "kitsuProject",
            "kitsuShot",
            "kitsuTask",
        ],
        async (res) => {
            if (res.kitsuHost) host = res.kitsuHost;
            if (res.kitsuEmail) email = res.kitsuEmail;
            if (res.kitsuToken) token = res.kitsuToken;
            if (res.kitsuProject) selectedProject = res.kitsuProject;
            if (res.kitsuShot) selectedShot = res.kitsuShot;
            if (res.kitsuTask) selectedTask = res.kitsuTask;

            if (host && token) {
                try {
                    projects = await getProjects(host, token);
                    taskStatuses = await getTaskStatuses(host, token);
                    const revStatus = taskStatuses.find(
                        (s) =>
                            s.short_name.toLowerCase() === "rev" ||
                            s.name.toUpperCase() === "REV" ||
                            s.name.toUpperCase() === "REVIEW",
                    );
                    if (revStatus) {
                        selectedStatus = revStatus.id;
                    }

                    if (selectedProject) {
                        shots = await getShots(host, token, selectedProject);
                    }
                    if (selectedShot) {
                        tasks = await getTasks(host, token, selectedShot);
                    }
                    isLoggedIn = true;
                } catch (e) {
                    statusMsg = "로그인 세션이 만료되었거나 실패했습니다.";
                    isLoggedIn = false;
                }
            } else {
                isLoggedIn = false;
            }
        },
    );

    async function handleLogin() {
        if (!host || !email || !password) {
            statusMsg = "모든 항목을 입력해주세요.";
            return;
        }
        isLoading = true;
        statusMsg = "로그인 중...";
        try {
            token = await login(host, email, password);
            statusMsg = "프로젝트 정보를 불러옵니다...";
            projects = await getProjects(host, token);
            taskStatuses = await getTaskStatuses(host, token);

            const revStatus = taskStatuses.find(
                (s) =>
                    s.short_name.toLowerCase() === "rev" ||
                    s.name.toUpperCase() === "REV" ||
                    s.name.toUpperCase() === "REVIEW",
            );
            if (revStatus && !selectedStatus) {
                selectedStatus = revStatus.id;
            }

            // 두 요청이 모두 성공했을 때만 로그인 상태로 전환
            chrome.storage.local.set({
                kitsuHost: host,
                kitsuEmail: email,
                kitsuToken: token,
            });
            isLoggedIn = true;
            statusMsg = "";
        } catch (e) {
            isLoggedIn = false;
            statusMsg = "로그인 실패. 주소와 계정 정보를 확인하세요.";
            console.error(e);
        } finally {
            isLoading = false;
        }
    }

    function handleLogout() {
        chrome.storage.local.remove(["kitsuToken"]);
        token = "";
        isLoggedIn = false;
        password = "";
        statusMsg = "";
    }

    async function onProjectChange() {
        selectedShot = "";
        selectedTask = "";
        shots = [];
        tasks = [];
        if (selectedProject) {
            shots = await getShots(host, token, selectedProject);
        }
    }

    async function onShotChange() {
        selectedTask = "";
        tasks = [];
        if (selectedShot) {
            tasks = await getTasks(host, token, selectedShot);
        }
    }

    async function handlePublish() {
        if (!selectedTask || !srcUrl) return;
        isLoading = true;
        isError = false;
        isSuccess = false;
        statusMsg = "업로드 중...";
        try {
            await publishFile(
                host,
                token,
                selectedTask,
                srcUrl,
                comment,
                selectedStatus,
            );

            chrome.storage.local.set({
                kitsuProject: selectedProject,
                kitsuShot: selectedShot,
                kitsuTask: selectedTask,
            });

            isSuccess = true;
            statusMsg = "업로드가 성공적으로 완료되었습니다!";
        } catch (e: any) {
            isError = true;
            statusMsg = `업로드 시스템 오류: ${e.message}`;
            console.error(e);
        } finally {
            isLoading = false;
        }
    }

    function close() {
        isVisible = false;
    }
</script>

{#if isVisible}
    <div
        class="fixed inset-0 z-[2147483647] pointer-events-none flex items-center justify-center font-sans text-left bg-transparent"
    >
        <div
            class="pointer-events-auto text-zinc-100 rounded-xl shadow-2xl p-6 w-[480px] max-w-[90vw] border border-zinc-700 relative"
            style="background-color: rgba(24, 24, 27, 1); box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);"
        >
            <button
                on:click={close}
                class="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors text-xl font-bold leading-none w-6 h-6 flex items-center justify-center"
                aria-label="Close"
            >
                &times;
            </button>

            <div class="flex justify-between items-center mb-4 pr-6">
                <h2 class="text-xl font-bold">Kitsu Publish</h2>
                {#if isLoggedIn}
                    <button
                        on:click={handleLogout}
                        class="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                    >
                        Logout
                    </button>
                {/if}
            </div>

            {#if !isLoggedIn}
                <!-- Login Form -->
                <div class="flex flex-col gap-3">
                    <label class="flex flex-col gap-1 text-sm">
                        <span class="text-zinc-400">Kitsu Host URL</span>
                        <input
                            type="url"
                            bind:value={host}
                            placeholder="https://mykitsu.example.com"
                            class="p-2 rounded bg-zinc-800 border border-zinc-700 focus:border-indigo-500 focus:outline-none transition-colors"
                        />
                    </label>

                    <label class="flex flex-col gap-1 text-sm">
                        <span class="text-zinc-400">Email</span>
                        <input
                            type="email"
                            bind:value={email}
                            placeholder="admin@example.com"
                            class="p-2 rounded bg-zinc-800 border border-zinc-700 focus:border-indigo-500 focus:outline-none transition-colors"
                        />
                    </label>

                    <label class="flex flex-col gap-1 text-sm">
                        <span class="text-zinc-400">Password</span>
                        <input
                            type="password"
                            bind:value={password}
                            placeholder="••••••••"
                            class="p-2 rounded bg-zinc-800 border border-zinc-700 focus:border-indigo-500 focus:outline-none transition-colors"
                        />
                    </label>

                    {#if statusMsg}
                        <div class="mt-2 text-sm text-center text-indigo-400">
                            {statusMsg}
                        </div>
                    {/if}

                    <div class="flex justify-end gap-2 mt-4">
                        <button
                            on:click={close}
                            disabled={isLoading}
                            class="px-4 py-2 hover:bg-zinc-800 rounded-lg text-sm text-zinc-300 transition-colors disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            on:click={handleLogin}
                            disabled={isLoading}
                            class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            Login
                        </button>
                    </div>
                </div>
            {:else}
                <!-- Publish Form -->
                <div class="flex gap-4">
                    <div class="w-1/2 flex flex-col justify-center">
                        <div
                            class="bg-zinc-950 rounded-lg p-2 border border-zinc-800 flex items-center justify-center h-[200px] overflow-hidden"
                        >
                            {#if mediaType === "image"}
                                <img
                                    src={srcUrl}
                                    alt="Target media"
                                    class="max-h-full object-contain"
                                />
                            {:else if mediaType === "video"}
                                <video
                                    src={srcUrl}
                                    controls
                                    class="max-h-full max-w-full"
                                    ><track kind="captions" /></video
                                >
                            {:else}
                                <span class="text-zinc-600 italic"
                                    >Unknown media type</span
                                >
                            {/if}
                        </div>
                    </div>

                    <div class="w-1/2 flex flex-col gap-3">
                        <label class="flex flex-col gap-1 text-sm">
                            <span class="text-zinc-400">Project</span>
                            <select
                                bind:value={selectedProject}
                                on:change={onProjectChange}
                                class="p-2 rounded bg-zinc-800 border border-zinc-700 text-sm"
                            >
                                <option value="">Select Project</option>
                                {#each projects as p}
                                    <option value={p.id}>{p.name}</option>
                                {/each}
                            </select>
                        </label>

                        <label class="flex flex-col gap-1 text-sm">
                            <span class="text-zinc-400">Shot</span>
                            <select
                                bind:value={selectedShot}
                                on:change={onShotChange}
                                disabled={!selectedProject}
                                class="p-2 rounded bg-zinc-800 border border-zinc-700 text-sm disabled:opacity-50"
                            >
                                <option value="">Select Shot</option>
                                {#each shots as s}
                                    <option value={s.id}>{s.name}</option>
                                {/each}
                            </select>
                        </label>
                        <!-- Task, Status Select -->
                        <div class="flex flex-col gap-3">
                            <label class="flex flex-col gap-1 text-sm">
                                <span class="text-zinc-400">Task</span>
                                <select
                                    bind:value={selectedTask}
                                    disabled={!selectedShot}
                                    class="p-2 rounded bg-zinc-800 border border-zinc-700 text-sm disabled:opacity-50"
                                >
                                    <option value="">Select Task</option>
                                    {#each tasks as t}
                                        <option value={t.id}
                                            >{t.task_type_name ||
                                                t.name}</option
                                        >
                                    {/each}
                                </select>
                            </label>
                            <label class="flex flex-col gap-1 text-sm">
                                <span class="text-zinc-400">Status</span>
                                <select
                                    bind:value={selectedStatus}
                                    disabled={!selectedTask ||
                                        taskStatuses.length === 0}
                                    class="p-2 rounded bg-zinc-800 border border-zinc-700 text-sm disabled:opacity-50"
                                >
                                    <option value="">Keep Existing</option>
                                    {#each taskStatuses as s}
                                        <option value={s.id}
                                            >{s.name} ({s.short_name})</option
                                        >
                                    {/each}
                                </select>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="mt-4">
                    <label class="flex flex-col gap-1 text-sm">
                        <span class="text-zinc-400">Comment (Optional)</span>
                        <input
                            type="text"
                            bind:value={comment}
                            placeholder="Add a comment..."
                            class="p-2 rounded bg-zinc-800 border border-zinc-700 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                    </label>
                </div>

                {#if statusMsg}
                    <div
                        class="mt-3 text-sm text-center font-medium {isError
                            ? 'text-red-400'
                            : isSuccess
                              ? 'text-green-400'
                              : 'text-indigo-400'}"
                    >
                        {statusMsg}
                    </div>
                {/if}

                <div class="flex justify-end gap-2 mt-6">
                    <button
                        on:click={close}
                        disabled={isLoading}
                        class="px-4 py-2 hover:bg-zinc-800 rounded-lg text-sm text-zinc-300 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        on:click={handlePublish}
                        disabled={!selectedTask || isLoading}
                        class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        Publish
                    </button>
                </div>
            {/if}
        </div>
    </div>
{/if}
