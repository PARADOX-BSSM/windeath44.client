import api from '../../services/api/client';

export const updateUserName = async (params: { name: string }) => {
  const response = await api.patch('/users/change/name', params);
  return response.data;
};

function base64ToFile(base64: string, filename: string): File {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export const updateUserProfile = async (params: { profile: string }) => {
  const formData = new FormData();
  const profileFile = base64ToFile(params.profile, 'profile.png');
  formData.append('profile', profileFile);
  const response = await api.patch('/users/change/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};
