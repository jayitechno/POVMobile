import * as Font from 'expo-font';

export async function loadFonts() {
  await Font.loadAsync({
    'Metropolis-Light': require('@assets/fonts/Metropolis-Light.otf'),
    'Metropolis-Regular': require('@assets/fonts/Metropolis-Regular.otf'),
    'Metropolis-Medium': require('@assets/fonts/Metropolis-Medium.otf'),
    'Metropolis-SemiBold': require('@assets/fonts/Metropolis-SemiBold.otf'),
    'Metropolis-Bold': require('@assets/fonts/Metropolis-Bold.otf'),
  });
}
