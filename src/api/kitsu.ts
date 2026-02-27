export interface KitsuProject {
    id: string;
    name: string;
}

export interface KitsuShot {
    id: string;
    name: string;
}

export interface KitsuTask {
    id: string;
    name?: string;
    task_type_name?: string;
}

export interface KitsuTaskStatus {
    id: string;
    name: string;
    short_name: string;
}

function getApiUrl(host: string, path: string): string {
    const cleanHost = host.replace(/\/+$/, '');
    const cleanPath = path.replace(/^\/+/, '');
    const separator = cleanPath.includes('?') ? '&' : '?';
    return `${cleanHost}/api/${cleanPath}${separator}kitsu_client=1`;
}

export async function login(host: string, email: string, password: string): Promise<string> {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    const res = await fetch(getApiUrl(host, 'auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
    });

    if (!res.ok) {
        const params = new URLSearchParams();
        params.append('email', cleanEmail);
        params.append('password', cleanPassword);

        const fbRes = await fetch(getApiUrl(host, 'auth/login'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params
        });

        if (!fbRes.ok) throw new Error('Login failed');
        const data = await fbRes.json();
        return data.access_token || data.token;
    }

    const data = await res.json();
    return data.access_token || data.token;
}

export async function getProjects(host: string, token: string): Promise<KitsuProject[]> {
    const res = await fetch(getApiUrl(host, 'data/projects?state=active'), {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
}

export async function getShots(host: string, token: string, projectId: string): Promise<KitsuShot[]> {
    const res = await fetch(getApiUrl(host, `data/shots?project_id=${projectId}`), {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch shots');
    return res.json();
}

export async function getTasks(host: string, token: string, shotId: string): Promise<KitsuTask[]> {
    const res = await fetch(getApiUrl(host, `data/shots/${shotId}/tasks`), {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
        return res.json();
    }

    // Fallback if the above endpoint does not exist
    const fbRes = await fetch(getApiUrl(host, `data/tasks?entity_id=${shotId}`), {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!fbRes.ok) throw new Error('Failed to fetch tasks');
    return fbRes.json();
}

export async function getTaskStatuses(host: string, token: string): Promise<KitsuTaskStatus[]> {
    const res = await fetch(getApiUrl(host, `data/task-status`), {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch task statuses');
    return res.json();
}

export async function publishFile(host: string, token: string, taskId: string, fileUrl: string, comment: string = '', taskStatusId?: string) {
    // 1. Task의 상태(task_status_id) 가 전달되지 않았다면 기존 상태를 유지하기 위해 조회합니다.
    let targetStatusId = taskStatusId;
    if (!targetStatusId) {
        const taskRes = await fetch(getApiUrl(host, `data/tasks/${taskId}`), {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!taskRes.ok) throw new Error('Failed to fetch task details');
        const taskData = await taskRes.json();
        targetStatusId = taskData.task_status_id;
    }

    // 2. 미디어 파일 Blob 추출 및 확장자 추론
    const imgRes = await fetch(fileUrl);
    const blob = await imgRes.blob();
    let ext = "png";
    if (blob.type.includes("video")) ext = "mp4";
    else if (blob.type.includes("jpeg")) ext = "jpg";

    // 3. Comment 껍데기만 먼저 생성
    let fdComment = new FormData();
    fdComment.append('comment', comment);
    if (targetStatusId) {
        fdComment.append('task_status_id', targetStatusId);
    }
    const commentRes = await fetch(getApiUrl(host, `actions/tasks/${taskId}/comment`), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fdComment
    });
    if (!commentRes.ok) throw new Error('Failed to create comment');
    const createdComment = await commentRes.json();

    // 4. Comment에 Preview Placeholder (Revision 객체) 등록 
    const previewRes = await fetch(getApiUrl(host, `actions/tasks/${taskId}/comments/${createdComment.id}/add-preview`), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: new FormData() // 빈 FormData 필요
    });
    if (!previewRes.ok) throw new Error('Failed to create preview placeholder');
    const previewData = await previewRes.json();

    // 5. 실제 파일 업로드 (해당 Preview ID를 목적지로)
    const fileFormData = new FormData();
    fileFormData.append('file', blob, `publish_media.${ext}`);

    const uploadRes = await fetch(getApiUrl(host, `pictures/preview-files/${previewData.id}`), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fileFormData
    });

    if (!uploadRes.ok) throw new Error('Failed to upload preview file');

    return uploadRes.json();
}
