import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-secret-key-change-me-in-prod';

export const encrypt = (data) => {
  const jsonStr = JSON.stringify(data);
  return CryptoJS.AES.encrypt(jsonStr, ENCRYPTION_KEY).toString();
};

export const decrypt = (encryptedStr) => {
  const bytes = CryptoJS.AES.decrypt(encryptedStr, ENCRYPTION_KEY);
  const jsonStr = bytes.toString(CryptoJS.enc.Utf8);
  return JSON.parse(jsonStr);
};
