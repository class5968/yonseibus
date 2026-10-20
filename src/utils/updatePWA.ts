import { isPWA } from './pwa';

const CURRENT_DEPLOYMENT_ID = import.meta.env.VITE_VERCEL_DEPLOYMENT_ID || import.meta.env.VITE_APP_VERSION || 'local';

export function getDeployID() {
    return CURRENT_DEPLOYMENT_ID;
}

export async function updatePWA() {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker) return;

    // 버전 자동 업데이트 알림은 PWA(standalone)로 실행 중일 때만 동작합니다.
    if (!isPWA()) return;

    const savedDeploymentId = localStorage.getItem('last_deployment_id');

    if (!savedDeploymentId) {
        alert('YonseiBus V2\n다음 실행시 업데이트를 자동으로 확인합니다.');
        localStorage.setItem('last_deployment_id', CURRENT_DEPLOYMENT_ID);
        window.location.reload();
    } else if (CURRENT_DEPLOYMENT_ID && savedDeploymentId !== CURRENT_DEPLOYMENT_ID) {
        console.log('새 버전이 감지되었습니다. 업데이트를 진행합니다...');
        alert('새로운 버전이 있습니다.\n자동으로 업데이트를 진행합니다.');

        try {
            const registrations = await navigator.serviceWorker.getRegistrations();

            for (let registration of registrations) {
                await registration.unregister();
            }

            localStorage.setItem('last_deployment_id', CURRENT_DEPLOYMENT_ID);

            if ('caches' in window) {
                const cacheNames = await caches.keys();
                await Promise.all(cacheNames.map(name => caches.delete(name)));
            }

            window.location.reload();
        } catch (error) {
            console.error('PWA 업데이트 중 오류 발생:', error);
            alert('업데이트 중 오류가 발생했습니다.\n페이지를 새로고침해주세요.');
        }
    }
}
