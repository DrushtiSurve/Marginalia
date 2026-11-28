import { router } from "expo-router";
import { useEffect } from "react";
import { Image, View } from "react-native";

export default function SplashScreen() {

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/home");
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f3e8d7",
      }}
    >
      <Image
        source={require("../../assets/images/M6.png")}
        style={{
          width: 220,
          height: 220,
          resizeMode: "contain",
        }}
      />
    </View>
  );
}