import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StatsCard from "@/components/StatsCard";
import PostsList from "@/components/PostsList";
import styles from "./dashboard.module.css";
import { cookies } from "next/headers";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // 🔹 Get current username from cookie
  const cookieStore = await cookies();
  const storedUser = cookieStore.get("currentUser");

  let username = "Guest";
  if (storedUser) {
    try {
      const userData = JSON.parse(storedUser.value);
      username = userData.username || "Guest";
    } catch (err) {
      console.error("⚠️ Error parsing currentUser cookie:", err);
    }
  }

  // 🔹 Initialize variables
  let userPosts = [];
  let totalViews = 0;
  let totalComments = 0;

  try {
    const postsRef = collection(db, "posts");
    const q = query(
      postsRef,
      where("author", "==", username),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    const postsData = [];

    for (const docSnap of snapshot.docs) {
      const postData = docSnap.data();
      const postId = docSnap.id;

      // 🔹 Clean story for summary
      const cleanStory = postData.story
        ? postData.story.replace(/<[^>]*>/g, "")
        : "";
      const summary =
        cleanStory.length > 300
          ? cleanStory.substring(0, 300) + "..."
          : cleanStory;

      // 🔹 Get comments subcollection
      const commentsRef = collection(db, "posts", postId, "comments");
      const commentsSnap = await getDocs(commentsRef);

      const commentsData = commentsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const commentCount = commentsData.length;
      totalComments += commentCount;
      totalViews += postData.views || 0;

      postsData.push({
        id: postId,
        head: postData.head || "Untitled Post",
        story: summary,
        imageurl: postData.imageurl || "",
        views: postData.views || 0,
        categories: postData.categories || [],
        comments: commentsData,
        commentCount,
        createdAt: postData.createdAt || null,
      });
    }

    userPosts = postsData;
  } catch (err) {
    console.error("🔥 Error fetching posts/comments:", err);
  }

  // 🔹 Total stats
  const totalPosts = userPosts.length;
  const stats = { totalPosts, totalViews, totalComments };

  return (
    <div className={styles.dashboard}>
      <Sidebar />
      <div className={styles.mainContent}>
        <Header username={username} />

        {/* 🔹 Stats Cards */}
        <div className={styles.statsContainer}>
          <StatsCard title="Total Posts" value={stats.totalPosts} />
          <StatsCard title="Total Views" value={stats.totalViews} />
          <StatsCard title="Total Comments" value={stats.totalComments} />
        </div>

        {/* 🔹 Posts list with comments */}
        <PostsList initialPosts={userPosts} username={username} />

        <Footer />
      </div>
    </div>
  );
}
