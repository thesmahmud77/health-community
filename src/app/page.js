import postapi from "./api/all-apis/post-api";
import PostCard from "./Components/post/post-card";

const homepage = async () => {
  const postdata = await postapi();
  console.log(postdata);
  return (
    <div>
      <h2>Health Communy</h2>
      {Array.isArray(postdata) &&
        postdata.map((post, index) => (
          <PostCard post={post} key={post?._id || index} />
        ))}
    </div>
  );
};

export default homepage;
