import { useFonts } from "expo-font";
import { Stack } from "expo-router";

export default function Layout() {

  const [fontsLoaded] = useFonts({
    Cinzel: require("../assets/fonts/Cinzel-SemiBold.ttf"),
    Raleway: require("../assets/fonts/Raleway-Regular.ttf"),
    RalewaySEMI: require("../assets/fonts/Raleway-SemiBold.ttf"),
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}