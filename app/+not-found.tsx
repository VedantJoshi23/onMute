import { Redirect } from 'expo-router';

/** Old or mistyped links open the app normally. */
export default function NotFoundScreen() {
  return <Redirect href="/" />;
}
