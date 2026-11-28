import {
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import { Bookmark } from "lucide-react-native";
import { useCallback, useState } from "react";
  
export default function HomeScreen() {
const [activeTab, setActiveTab] = useState("Recent");
const [menuVisible, setMenuVisible] = useState(false);
const [selectedBook, setSelectedBook] = useState(null);
const [renameVisible, setRenameVisible] = useState(false);
const [newTitle, setNewTitle] = useState("");
const [books, setBooks] = useState([
    
  {
    id: 1,
    title: "The Secret History",
    bookmarked: false,
    currentPage: 184,
    totalPages: 640,
    lastOpened: Date.now() - 86400000,
  },
  {
    id: 2,
    title: "A Little Life",
    bookmarked: false,
    currentPage: 72,
    totalPages: 720,
    lastOpened: Date.now(),
  },
  {
    id: 3,
    title: "The Bell Jar",
    bookmarked: false,
    currentPage: 45,
    totalPages: 230,
    lastOpened: Date.now(),
  },
  {
    id: 4,
    title: "White Nights",
    bookmarked: false,
    currentPage: 20,
    totalPages: 90,
    lastOpened: Date.now(),
  },
]);

useFocusEffect(
  useCallback(() => {
    const update = async () => {
      const updatedBooks = await Promise.all(
        books.map(async (book) => {
          if (!book.uri) return book;

          const storageKey = `pdf_page_${book.uri.replace(/[^a-zA-Z0-9]/g, "_")}`;
          const totalPagesKey = `pdf_total_${book.uri.replace(/[^a-zA-Z0-9]/g, "_")}`;

          const savedPage = await AsyncStorage.getItem(storageKey);
          const savedTotal = await AsyncStorage.getItem(totalPagesKey);

          return {
            ...book,
            ...(savedPage && { currentPage: Number(savedPage) }),
            ...(savedTotal && { totalPages: Number(savedTotal) }),
          };
        })
      );
      setBooks(updatedBooks);
      saveBooksToStorage(updatedBooks);
    };
    update();
  }, [books.length])
);


   const currentBook =
  [...books]
    .filter((book) => book.uri)
    .sort((a, b) => b.lastOpened - a.lastOpened)[0];

    const progressPercent = currentBook
  ? Math.round(
      (currentBook.currentPage /
        currentBook.totalPages) *
        100
    )
  : 0;


        const pickPDF = async () => {

        const result =
          await DocumentPicker.getDocumentAsync({
            type: "application/pdf",
          });

        if (!result.canceled) {

          const file = result.assets[0];

          const newBook = {
          id: Date.now(),

          title: file.name
            .replace(".pdf", "")
            .replace(/_/g, " ")
            .replace(/OceanofPDF.com/g, "")
            .trim(),

          uri: file.uri,

          bookmarked: false,
          currentPage: 1,
          totalPages: 100,
          lastOpened: Date.now(),
        };

          setBooks([newBook, ...books]);

        }

      };


      const getLastOpenedText = (time) => {

    const diff =
      Date.now() - time;

    const minutes =
      Math.floor(diff / 60000);

    const hours =
      Math.floor(diff / 3600000);

    const days =
      Math.floor(diff / 86400000);

    if (minutes < 1) {
      return "Opened just now";
    }

    if (minutes < 60) {
      return `Opened ${minutes} min ago`;
    }

    if (hours < 24) {
      return `Opened ${hours} hr ago`;
    }

    if (days === 1) {
      return "Opened yesterday";
    }

    return `Opened ${days} days ago`;
  };


  const saveBooksToStorage = async (updatedBooks) => {
  try {
    await AsyncStorage.setItem("books", JSON.stringify(updatedBooks));
  } catch (e) {}
};


  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#f3e8d7",
      }}
    >
      
      {/* TOP SECTION */}
      <View
        style={{
          paddingTop: 70,
          paddingHorizontal: 25,
          paddingBottom: 20,
        }}
      >

        {/* APP TITLE */}
       {/* APP TITLE ROW */}
<View
  style={{
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  }}
>

  {/* LOGO */}
  <Image
    source={require("../../assets/images/M3.png")}
    style={{
      width: 80,
      height: 80,
      resizeMode: "contain",
      marginRight: 12,
    }}
  />

  {/* TITLE */}
  <Text
    style={{
      fontFamily: "Cinzel",
      fontSize: 15,
      marginLeft: -10,
      color: "#5a3a36",
    }}
  >
    Read without leaving the app.
  </Text>

</View>

        {/* CURRENTLY READING CARD */}
        <View
          style={{
            backgroundColor: "#f6d6d1",
            borderRadius: 28,
            padding: 22,
          }}
        >

          <Text
            style={{
              fontFamily:"Raleway",
              color: "#5a3a36",
              fontSize: 22,
              marginBottom: 10,
            }}
          >
            Currently Reading
          </Text>

          <Text
            style={{
              fontFamily:"Raleway",
              color: "#5a3a36",
              fontSize: 18,
              marginBottom: 6,
            }}
          >
        {currentBook?.title || "No PDF opened yet"}  
        </Text>

          <Text
            style={{
              fontFamily:"RalewaySEMI",
              color: "#5a3a36",
              opacity: 0.6,
              marginBottom: 18,
            }}
          >
        Page {currentBook?.currentPage || 0}
          </Text>


          <View
        style={{
          height: 12,
          backgroundColor: "#ead8d2",
           borderWidth: 1.0,
          borderColor: "#e7c7c2",
          borderRadius: 50,
          overflow: "hidden",
          marginBottom: 14,
        }}
      >

        <View
          style={{
            width: `${progressPercent}%`,
            height: "100%",
            backgroundColor: "#bdd8b0",
            borderRadius: 20,
          }}
        />

      </View>

      <Text
        style={{
          fontFamily: "RalewaySEMI",
          color: "#5a3a36",
          marginBottom: 18,
        }}
      >
        {progressPercent}% completed
      </Text>

          <TouchableOpacity
          onPress={() => {

          if (!currentBook?.uri) return;

          router.push({
            pathname: "/PDFReaderScreen",
            params: {
              pdfUri: currentBook.uri,
            },
          });

        }}
            style={{
              backgroundColor: "#bdd8b0",
              alignSelf: "flex-start",
              paddingHorizontal: 18,
              paddingVertical: 12,
              borderRadius: 18,
            }}
          >
            <Text
              style={{
                fontFamily:"RalewaySEMI",
                color: "#5a3a36",
              }}
            >
              Continue Reading
            </Text>
          </TouchableOpacity>

        </View>

      </View>

      {/* NAVIGATION PILLS */}
      {/* NAVIGATION PILLS */}
<View
  style={{
    paddingHorizontal: 20,
    marginBottom: 20,
  }}
>
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
  >
    {[
      "Recent",
      "Bookmarked",
      "Saved Words",
      "Annotations",
      "Notes",
    ].map((item, index) => (
     <TouchableOpacity
          key={index}
          onPress={() => {
            setActiveTab(item);
          }}
        style={{
        backgroundColor:
          activeTab === item
            ? "#e7c7c2"
            : "#e8dccd",
          paddingHorizontal: 18,
          paddingVertical: 12,
          borderRadius: 20,
          marginRight: 12,
          height: 45,
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily:"RalewaySEMI",
            color:
              activeTab === item
                ? "#4a2d2a"
                : "#5a3a36",
            }}
        >
          {item}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
</View>

      {/* OPENED FILES SECTION */}
      <View
        style={{
          flex: 1,
          backgroundColor: "#fff8f2",
          borderTopLeftRadius: 35,
          borderTopRightRadius: 35,
          paddingTop: 28,
          paddingHorizontal: 25,
        }}
      >

        <Text
          style={{
            fontFamily:"Raleway",
            fontSize: 22,
            color: "#5a3a36",
            marginBottom: 25,
          }}
        >
      {activeTab === "Bookmarked"
      ? "Bookmarked Reads"
      : "Opened Files"}
          </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
        >

{books
  .filter((book) => {
        if (activeTab === "Bookmarked") {
      return book.bookmarked === true;
    }

    if (activeTab === "Recent") {
      return true;
    }

    return false;
  })
  .map((book) => (
   
      <TouchableOpacity
      key={book.id}
      activeOpacity={0.9}
      onPress={() => {
        router.push({
        pathname: "/PDFReaderScreen",
        params: {
        pdfUri: book.uri,
          },
        });
      }}
      style={{
        backgroundColor: "#f6ede4",
        padding: 20,
        borderRadius: 24,
        marginBottom: 18,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      
    {/* LEFT SIDE */}
      <View
        style={{
          flex: 1,
          paddingRight: 14,
        }}
      >
        <Text
          numberOfLines={2}
          style={{
            fontFamily: "Raleway",
            color: "#5a3a36",
            fontSize: 18,
            marginBottom: 6,
          }}
        >
          {book.title}
        </Text>

      <Text
        style={{
          fontFamily: "RalewaySEMI",
          color: "#5a3a36",
          opacity: 0.6,
        }}
      >
        {getLastOpenedText(book.lastOpened)}
      </Text>
    </View>

          {/* RIGHT SIDE ICONS */}
        <View
          style={{
           flexDirection: "row",
           alignItems: "flex-start",
           paddingTop: 4,
          }}
        >

          {/* BOOKMARK BUTTON */}
          <TouchableOpacity
            style={{
              marginRight: 18,
            }}
            onPress={() => {
              setBooks(
                books.map((b) =>
                  b.id === book.id
                    ? {
                        ...b,
                        bookmarked: !b.bookmarked,
                      }
                    : b
                )
              );
            }}
          >
            <Bookmark
              size={22}
              color={
                book.bookmarked
                  ? "#d4b15a"
                  : "#5a3a36"
              }
              fill={
                book.bookmarked
                  ? "#d4b15a"
                  : "transparent"
              }
            />
          </TouchableOpacity>

          {/* MENU BUTTON */}
          <TouchableOpacity
          onPress={() => {
            setSelectedBook(book);
            setMenuVisible(true);
          }}
        >
          <Text
            style={{
              fontSize: 22,
              color: "#5a3a36",
            }}
          >
            ⋮
          </Text>
        </TouchableOpacity>

        </View>
</TouchableOpacity>
))}
  </ScrollView>
  </View>



      <Modal
  transparent={true}
  visible={menuVisible}
  animationType="fade"
>

  <TouchableOpacity
    activeOpacity={1}
    onPress={() => setMenuVisible(false)}
    style={{
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.2)",
      justifyContent: "center",
      alignItems: "center",
    }}
  >

    <View
      style={{
        width: 260,
        backgroundColor: "#fff8f2",
        borderRadius: 28,
        padding: 20,
      }}
    >

      <Text
        style={{
          fontFamily: "RalewaySEMI",
          fontSize: 18,
          color: "#5a3a36",
          marginBottom: 20,
        }}
      >
        {selectedBook?.title}
      </Text>

      {/* SHARE BUTTON */}
      <TouchableOpacity
        style={{
          marginBottom: 18,
        }}
      >
        <Text
          style={{
            fontFamily: "Raleway",
            fontSize: 16,
            color: "#5a3a36",
          }}
        >
          Share PDF
        </Text>
      </TouchableOpacity>


      {/* RENAME BUTTON */}
        <TouchableOpacity
        style={{
          marginBottom: 18,
        }}
        onPress={() => {
          setNewTitle(selectedBook?.title || "");
          setRenameVisible(true);
          setMenuVisible(false);
        }}
      >
        <Text
          style={{
            fontFamily: "Raleway",
            fontSize: 16,
            color: "#5a3a36",
          }}
        >
          Rename PDF
        </Text>
      </TouchableOpacity>

      {/* DELETE BUTTON */}
      <TouchableOpacity
        onPress={() => {
          setBooks(
            books.filter(
              (b) => b.id !== selectedBook.id
            )
          );

          setMenuVisible(false);
        }}
      >
        <Text
          style={{
            fontFamily: "Raleway",
            fontSize: 16,
            color: "#c06b5d",
          }}
        >
          Delete PDF
        </Text>
      </TouchableOpacity>

    </View>

  </TouchableOpacity>

</Modal>


<Modal
  transparent={true}
  visible={renameVisible}
  animationType="fade"
>

  <TouchableOpacity
    activeOpacity={1}
    onPress={() => setRenameVisible(false)}
    style={{
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.2)",
      justifyContent: "center",
      alignItems: "center",
    }}
  >

    <View
      style={{
        width: 280,
        backgroundColor: "#fff8f2",
        borderRadius: 28,
        padding: 22,
      }}
    >

      <Text
        style={{
          fontFamily: "RalewaySEMI",
          fontSize: 18,
          color: "#5a3a36",
          marginBottom: 18,
        }}
      >
        Rename PDF
      </Text>

      <TextInput
        value={newTitle}
        onChangeText={setNewTitle}
        placeholder="Enter new title"
        placeholderTextColor="#9a847d"
        style={{
          backgroundColor: "#f6ede4",
          borderRadius: 18,
          paddingHorizontal: 16,
          paddingVertical: 14,
          fontFamily: "Raleway",
          color: "#5a3a36",
          marginBottom: 20,
        }}
      />

      <TouchableOpacity
        onPress={() => {
          setBooks(
            books.map((b) =>
              b.id === selectedBook.id
                ? {
                    ...b,
                    title: newTitle,
                  }
                : b
            )
          );

          setRenameVisible(false);
        }}
        style={{
          backgroundColor: "#bdd8b0",
          paddingVertical: 14,
          borderRadius: 18,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "RalewaySEMI",
            color: "#5a3a36",
          }}
        >
          Save
        </Text>
      </TouchableOpacity>

    </View>

  </TouchableOpacity>

</Modal>

      {/* FLOATING BUTTON */}
      <TouchableOpacity
      onPress={pickPDF}
        style={{
          position: "absolute",
          bottom: 95,
          right: 25,
          width: 70,
          height: 70,
          borderRadius: 35,
          backgroundColor: "#bdd8b0",
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#000",
          shadowOpacity: 0.12,
          shadowRadius: 10,
          elevation: 8,
        }}
      >
        <Text
          style={{
            fontSize: 34,
            color: "#5a3a36",
            marginTop: -2,
          }}
        >
          +
        </Text>
      </TouchableOpacity>
    </View>
  );
}