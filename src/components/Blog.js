import {useContext} from "react";
import {Link} from "react-router-dom";
import {LanguageContext} from "../utils/LanguageContext";
import {getAllPosts} from "../utils/posts";

function Blog() {
    const {languageData} = useContext(LanguageContext);
    const postNames = languageData.blog.posts;
    const posts = getAllPosts(postNames);

    return (
        <div className="container mx-auto mt-20 px-8">
            <div className="space-y-8">
                {posts.map(post => (
                    <article key={post.slug} className="border-b border-gray-700 pb-6">
                        <Link to={`/Blog/${post.slug}`}>
                            <h2 className="text-xl md:text-2xl text-white hover:text-blue-400 font-mono font-bold mb-2">
                                {post.title}
                            </h2>
                        </Link>
                        <p className="text-gray-400 text-sm mb-2">{post.date}</p>
                        <p className="text-gray-300">{post.excerpt}</p>
                    </article>
                ))}
            </div>
        </div>
    );
}

export default Blog;