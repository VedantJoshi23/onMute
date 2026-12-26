import { Redirect } from 'expo-router';

import { useSettings } from '@/contexts/SettingsContext';

export default function Index() {
  const { need } = useSettings();
  return <Redirect href={need ? '/talk' : '/welcome'} />;
}
