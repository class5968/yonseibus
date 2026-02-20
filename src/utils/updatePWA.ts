const CURRENT_DEPLOYMENT_ID = import.meta.env.VITE_VERCEL_DEPLOYMENT_ID || import.meta.env.VITE_APP_VERSION || 'local';

export async function updatePWA() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  const savedDeploymentId = localStorage.getItem('last_deployment_id');

  // 1. 배포 ID가 다를 경우 (새 버전 배포됨)
  if (CURRENT_DEPLOYMENT_ID && savedDeploymentId !== CURRENT_DEPLOYMENT_ID) {
    console.log('새 버전이 감지되었습니다. 업데이트를 진행합니다...');
    
    // 업데이트 알림
    alert('새로운 버전이 있습니다.\n자동으로 업데이트를 진행합니다.');
    
    try {
      // 2. 등록된 모든 서비스 워커 찾기
      const registrations = await navigator.serviceWorker.getRegistrations();
      
      for (let registration of registrations) {
        // 3. 서비스 워커 제거
        await registration.unregister();
      }

      // 4. 새로운 배포 ID 저장
      localStorage.setItem('last_deployment_id', CURRENT_DEPLOYMENT_ID);

      // 5. 캐시 삭제 (선택 사항이나 권장)
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }

      // 6. 페이지 강제 새로고침 (서버에서 최신 자원 호출)
      window.location.reload();
    } catch (error) {
      console.error('PWA 업데이트 중 오류 발생:', error);
      alert('업데이트 중 오류가 발생했습니다.\n페이지를 새로고침해주세요.');
    }
  } else if (!savedDeploymentId) {
    // 첫 방문 시 현재 배포 ID 저장
    localStorage.setItem('last_deployment_id', CURRENT_DEPLOYMENT_ID);
  }
}
