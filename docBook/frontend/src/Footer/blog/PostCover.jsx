// A guide's illustration. The picture is decorative: the title next to it says what it shows.
export default function PostCover({ post, className = "" }) {
  return <img src={post.image} alt="" loading="lazy" className={`block w-full object-cover ${className}`} />;
}
