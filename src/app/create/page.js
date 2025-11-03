"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getFirestore, collection, doc, setDoc, getDocs } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { app } from "@/lib/firebase";
import Image from "next/image";
import styles from "./create.module.css";

export default function CreateStoryPage() {
  const db = getFirestore(app);
  const storage = getStorage(app);
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("Guest");

  const [title, setTitle] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryPreview, setCategoryPreview] = useState([]);
  const [folders, setFolders] = useState([]);
  const [folder, setFolder] = useState("");
  const [episodesCount, setEpisodesCount] = useState(1);
  const [episodesContent, setEpisodesContent] = useState([]);

  // 🔹 Fata username muri localStorage
  useEffect(() => {
    const userStr = localStorage.getItem("currentUser");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUsername(user.username || "Guest");
      } catch (err) {
        console.error("Error parsing currentUser:", err);
        setUsername("Guest");
      }
    }
  }, []);

  // 🔹 Fata folders z'umukoresha
  useEffect(() => {
    if (!username) return;
    const fetchFolders = async () => {
      try {
        const qSnap = await getDocs(collection(db, "folders"));
        const userFolders = [];
        qSnap.forEach((doc) => {
          const data = doc.data();
          if (data.author === username) {
            userFolders.push({ id: doc.id, title: data.title });
          }
        });
        setFolders(userFolders);
      } catch (err) {
        console.error("Error fetching folders:", err);
      }
    };
    fetchFolders();
  }, [username, db]); // added db to dependencies

  // 🔹 Step 1 handler
  const handleStep1 = (e) => {
    e.preventDefault();
    if (!title || !folder || !episodesCount || episodesCount < 1 || categories.length === 0) {
      alert("Wuzuza fields zose neza!");
      return;
    }
    setEpisodesContent(Array.from({ length: episodesCount }, () => ""));
    setStep(2);
  };

  // 🔹 Step 2 handler
  const handleStep2 = async (e) => {
    e.preventDefault();
    if (episodesContent.some((ep) => !ep.trim())) {
      alert("Andika content ya buri episode!");
      return;
    }

    let imageUrl = "";
    if (imageFile) {
      const storageRef = ref(storage, `stories/${Date.now()}_${imageFile.name}`);
      await uploadBytes(storageRef, imageFile);
      imageUrl = await getDownloadURL(storageRef);
    }

    const promises = episodesContent.map((content, index) => {
      const postRef = doc(collection(db, "posts"));
      return setDoc(postRef, {
        head: `${title} - Episode ${index + 1}`,
        story: content,
        categories,
        folderId: folder,
        imageUrl,
        author: username,
        createdAt: new Date().toISOString(),
        episodeNumber: index + 1,
      });
    });

    try {
      await Promise.all(promises);
      alert("Inkuru zose zoherejwe neza!");
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Hari ikibazo cyo kubika inkuru!");
    }
  };

  const handleCategoryChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, (opt) => opt.value);
    setCategories(selected);
    setCategoryPreview(selected);
  };

  const handleEpisodeChange = (index, value) => {
    setEpisodesContent((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.usernameDisplay}>
        Ura logged in nka: <span className={styles.username}>{username}</span>
      </div>

      <h1 className={styles.title}>NewTalentsG Stories Uploader</h1>

      {step === 1 && (
        <form onSubmit={handleStep1} className={styles.form}>
          <h2>Step 1: Inkuru y&apos;ingenzi</h2>
          <input
            type="text"
            placeholder="Umutwe w&apos;inkuru"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={styles.input}
            required
          />
          <input
            type="file"
            onChange={(e) => setImageFile(e.target.files[0])}
            className={styles.input}
          />

          <select
            multiple
            value={categories}
            onChange={handleCategoryChange}
            className={styles.select}
          >
            <option value="Action">Action</option>
            <option value="Drama">Drama</option>
            <option value="Comedy">Comedy</option>
            <option value="Romance">Romance</option>
            <option value="Horror">Horror</option>
            <option value="Sci-Fi">Sci-Fi</option>
            <option value="Fantasy">Fantasy</option>
          </select>

          <div className={styles.tagsPreview}>
            {categoryPreview.map((cat) => (
              <span key={cat} className={styles.tag}>{cat}</span>
            ))}
          </div>

          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className={styles.select}
            required
          >
            <option value="">-- Hitamo folder --</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.title}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            placeholder="Umubare wa episodes"
            value={episodesCount}
            onChange={(e) => setEpisodesCount(parseInt(e.target.value))}
            className={styles.input}
            required
          />
          <button type="submit" className={styles.button}>Next</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleStep2} className={styles.form}>
          <h2>Step 2: Andika episodes</h2>
          {episodesContent.map((content, index) => (
            <div key={index} className={styles.episodeContainer}>
              <h3>Episode {index + 1}</h3>
              <div
                contentEditable
                className={styles.editableDiv}
                onInput={(e) => handleEpisodeChange(index, e.currentTarget.innerHTML)}
                suppressContentEditableWarning={true}
              ></div>
            </div>
          ))}
          <button type="submit" className={styles.button}>Submit All Episodes</button>
        </form>
      )}
    </div>
  );
}
