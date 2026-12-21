import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';

const storageKey = '@trocas/profile/v1';

export const emptyProfile = {
  name: '',
  email: '',
  phone: '',
  company: '',
  role: '',
  department: '',
  employeeId: '',
  team: '',
  start: '',
  photo: '',
};

export type Profile = typeof emptyProfile;

export async function loadProfile(): Promise<Profile> {
  const value = await AsyncStorage.getItem(storageKey);
  if (!value) return emptyProfile;
  const data = JSON.parse(value);
  const profile = { ...emptyProfile };
  for (const key of Object.keys(profile) as (keyof Profile)[]) {
    if (typeof data[key] === 'string') profile[key] = data[key];
  }
  return profile;
}

export async function saveProfile(draft: Profile) {
  const profile = { ...draft };
  for (const key of Object.keys(profile) as (keyof Profile)[]) {
    profile[key] = profile[key].trim();
  }
  await AsyncStorage.setItem(storageKey, JSON.stringify(profile));
  return profile;
}

export async function choosePhoto() {
  const result = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
  });
  if (result.canceled) return null;

  // Keep a small local copy because the picker URI can point to a temporary file.
  const { uri, width, height } = result.assets[0];
  const side = Math.min(width, height);
  const context = ImageManipulator.manipulate(uri);
  if (side > 0 && width !== height) {
    context.crop({
      originX: Math.floor((width - side) / 2),
      originY: Math.floor((height - side) / 2),
      width: side,
      height: side,
    });
  }
  const image = await context.resize({ width: 384 }).renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.82, base64: true });
  if (!saved.base64) throw new Error('Foto indisponível');
  return 'data:image/jpeg;base64,' + saved.base64;
}
