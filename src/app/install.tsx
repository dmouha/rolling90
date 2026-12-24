import { router } from 'expo-router';
import { Install } from '../ui/Install';
export default function InstallScreen() { return <Install onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))} /> }
