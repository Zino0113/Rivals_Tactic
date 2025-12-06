/**
 * 파일 경로에서 파일명만 추출하여 "이름"으로 변환하는 함수
 * 예: '/src/assets/maps/factory_map.png' -> 'Factory Map'
 */
const formatName = (path) => {
  const fileName = path.split('/').pop().split('.')[0];
  return fileName
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

/**
 * Vite의 import.meta.glob 기능을 사용하여 폴더 스캔
 * assets 폴더 구조에 맞춰서 파일들을 자동으로 가져옵니다.
 */
const mapFiles = import.meta.glob('../assets/maps/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
const characterFiles = import.meta.glob('../assets/characters/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
const weaponFiles = import.meta.glob('../assets/weapons/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });

// ★ 유틸리티 폴더 스캔 추가 (src/assets/utils 폴더가 필요합니다) ★
const utilFiles = import.meta.glob('../assets/utils/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });

// --- 1. 맵 데이터 생성 ---
export const MAPS = Object.entries(mapFiles).map(([path, url]) => ({
  name: formatName(path),
  url: url,
}));

// 맵이 하나도 없을 때 에러 방지
if (MAPS.length === 0) {
  MAPS.push({
    name: 'No Maps Found',
    url: 'https://via.placeholder.com/800x600/333333/FFFFFF?text=Add+Maps+to+src/assets/maps'
  });
}

// --- 2. 아이템 데이터 생성 ---

// 캐릭터
const characters = Object.entries(characterFiles).map(([path, url]) => ({
  id: path.split('/').pop().split('.')[0],
  type: 'player',
  label: formatName(path),
  imageUrl: url,
}));

// 무기
const weapons = Object.entries(weaponFiles).map(([path, url]) => ({
  id: path.split('/').pop().split('.')[0],
  type: 'weapon',
  label: formatName(path),
  imageUrl: url,
}));

// ★ 유틸리티 데이터 생성 로직 추가 ★
const utils = Object.entries(utilFiles).map(([path, url]) => ({
  id: path.split('/').pop().split('.')[0],
  type: 'util',  // 타입을 util로 지정
  label: formatName(path),
  imageUrl: url,
}));

// 모든 에셋 합치기
export const ASSETS = [...characters, ...weapons, ...utils];