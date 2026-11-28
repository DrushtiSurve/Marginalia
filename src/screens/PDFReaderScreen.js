import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Text,
  TouchableOpacity,
  View,
  Pressable,
} from "react-native";
import Pdf from "react-native-pdf";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PDFReaderScreen() {

  const { pdfUri } = useLocalSearchParams();

  const storageKey = `pdf_page_${pdfUri.replace(/[^a-zA-Z0-9]/g, "_")}`;

  const [currentPage, setCurrentPage] = useState(0);
  const [initialPage, setInitialPage] = useState(1);
  const [isReady, setIsReady] = useState(false);
  const [pdfLoaded, setPdfLoaded] = useState(false);
  const [page, setPage] = useState(undefined);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [horizontal, setHorizontal] =useState(false);
  const [showUI, setShowUI] = useState(true);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    loadSavedPage();
  }, []);

  const loadSavedPage = async () => {
    try {
      const savedPage = await AsyncStorage.getItem(storageKey);
      if (savedPage) {
        const p = Number(savedPage);
        setInitialPage(p);
        setCurrentPage(p - 1);
      }
      setPdfLoaded(true);
      setIsReady(true);
    } catch (error) {
      console.log(error);
      setIsReady(true);
    }
  };

  if (!isReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f3e8d7",
        }}
      >
        <Text>Loading PDF...</Text>
      </View>
    );
  }

  return (

   <SafeAreaView
    style={{
      flex: 1,
      backgroundColor: "#fff",
    }}
  >

      <View
        style={{
          paddingTop: 55,
          paddingBottom: 12,
          backgroundColor: "#f3e8d7",
          alignItems: "center",
        }}
      >

        <Text
          style={{
            fontFamily: "RalewaySEMI",
            color: "#5a3a36",
          }}
        >
          Page {currentPage + 1}
        </Text>

      </View>

      <Modal
  visible={showModeMenu}
  transparent
  animationType="fade"
>

  <TouchableOpacity
    activeOpacity={1}
    onPress={() => setShowModeMenu(false)}
    style={{
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0,0,0,0.3)",
    }}
  >

    <View
      style={{
        backgroundColor: "#f3e8d7",
        padding: 20,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
      }}
    >

      <TouchableOpacity
        onPress={() => {

          setHorizontal(false);
          setShowModeMenu(false);

        }}
      >

        <Text
          style={{
            fontSize: 18,
            marginBottom: 20,
          }}
        >
          Continuous Scroll
        </Text>

      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {

          setHorizontal(true);
          setShowModeMenu(false);

        }}
      >

        <Text
          style={{
            fontSize: 18,
          }}
        >
          Single Page
        </Text>

      </TouchableOpacity>

    </View>

  </TouchableOpacity>

</Modal>

     {pdfLoaded && (

  <Pressable
    style={{ flex: 1 }}
    onPress={() => {

      setShowUI(!showUI);

    }}
  >

    <Pdf
      key={initialPage}
      source={{ uri: pdfUri }}
      defaultPage={initialPage}
      page={page}
      horizontal={horizontal}

      onLoadComplete={async (numberOfPages) => {

        try {

          const totalPagesKey =
            `pdf_total_${pdfUri.replace(/[^a-zA-Z0-9]/g, "_")}`;

          await AsyncStorage.setItem(
            totalPagesKey,
            numberOfPages.toString()
          );

        } catch (error) {

          console.log(error);

        }

        setTimeout(() => {

          setPage(initialPage);

        }, 100);

      }}

      onPageChanged={async (p) => {

        if (!hasLoadedRef.current) {

          hasLoadedRef.current = true;
          return;

        }

        setCurrentPage(p - 1);

        try {

          await AsyncStorage.setItem(
            storageKey,
            p.toString()
          );

        } catch (error) {

          console.log(error);

        }

      }}

      style={{
        flex: 1,
      }}
    />

  </Pressable>

)}

      <View
  style={{
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: 15,
    paddingBottom: 35,
    backgroundColor: "#f3e8d7",
  }}
>

  <TouchableOpacity
    onPress={() => setShowModeMenu(true)}
  >

    <Text
      style={{
        fontSize: 22,
        fontFamily: "RalewaySEMI",
        color: "#5a3a36",
      }}
    >
      M
    </Text>

  </TouchableOpacity>

</View>

</SafeAreaView>

);

}